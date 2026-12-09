import { getTenantContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import { BedDouble, Users, Wallet, FileText, ArrowUpRight, Activity } from "lucide-react";

export default async function DashboardPage() {
  const tenant = await getTenantContext();
  const supabase = await createClient();
  const [occupancy, availability, expenses, invoices] = await Promise.all([
    supabase.from("vw_ocupacao_base").select("camas_operacionais,camas_ocupadas,camas_disponiveis,taxa_ocupacao"),
    supabase.from("vw_disponibilidade_camas").select("cama_id,estado").limit(1000),
    supabase.from("despesa").select("valor_total,estado_aprovacao").is("deleted_at", null).limit(1000),
    supabase.from("vw_faturacao_cliente").select("valor_total,valor_recebido,saldo_em_aberto").limit(1000)
  ]);
  const sum = (items: any[] | null, key: string) => (items || []).reduce((total, item) => total + Number(item[key] || 0), 0);
  const totalBeds = sum(occupancy.data, "camas_operacionais");
  const occupied = sum(occupancy.data, "camas_ocupadas");
  const available = sum(occupancy.data, "camas_disponiveis");
  const expenseTotal = sum(expenses.data, "valor_total");
  const invoiceOpen = sum(invoices.data, "saldo_em_aberto");
  const occupancyRate = totalBeds ? Math.round((occupied / totalBeds) * 100) : 0;
  const cards = [
    { title: "Camas operacionais", value: totalBeds.toLocaleString("pt-PT"), note: `${available} disponíveis`, icon: BedDouble },
    { title: "Ocupação atual", value: `${occupancyRate}%`, note: `${occupied} camas ocupadas`, icon: Users },
    { title: "Despesas registadas", value: money(expenseTotal, tenant.currency), note: `${expenses.data?.length || 0} registos`, icon: Wallet },
    { title: "Saldo por receber", value: money(invoiceOpen, tenant.currency), note: "Faturas em aberto", icon: FileText }
  ];
  return <div className="dashboard-stack">
    <div className="welcome-row"><div><span className="eyebrow">PAINEL DE CONTROLO</span><h1>Bom dia, {tenant.userName.split(" ")[0]}</h1><p>Acompanhe a operação de alojamento da <strong>{tenant.companyName}</strong>.</p></div><div className="date-chip"><Activity size={15} /> Dados do Supabase</div></div>
    <div className="stats-grid">{cards.map((card) => { const Icon = card.icon; return <article className="stat-card" key={card.title}><div className="stat-top"><span>{card.title}</span><span className="stat-icon"><Icon size={18} /></span></div><strong className="stat-value">{card.value}</strong><span className="stat-note">{card.note}</span></article>; })}</div>
    <div className="dashboard-grid">
      <section className="panel occupancy-panel"><div className="panel-heading"><div><h2>Ocupação por alojamento</h2><p>Distribuição de camas por base de vida</p></div><a href="/relatorios">Ver relatório <ArrowUpRight size={15} /></a></div>
        {occupancy.data?.length ? <div className="occupancy-list">{occupancy.data.map((item: any, i: number) => <div className="occupancy-item" key={`${item.alojamento}-${i}`}><div className="occupancy-meta"><strong>{item.alojamento || "Alojamento"}</strong><span>{item.camas_ocupadas || 0}/{item.camas_operacionais || 0} camas</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, Number(item.taxa_ocupacao || 0))}%` }} /></div></div>)}</div> : <div className="empty-state compact">Ainda não existem dados de ocupação disponíveis.</div>}
      </section>
      <section className="panel quick-panel"><div className="panel-heading"><div><h2>Acesso rápido</h2><p>Operações frequentes</p></div></div><div className="quick-links"><a href="/check-in"><span className="quick-icon"><BedDouble size={18} /></span><span><strong>Registar check-in</strong><small>Entrada e cama</small></span><ArrowUpRight size={16} /></a><a href="/despesas"><span className="quick-icon"><Wallet size={18} /></span><span><strong>Nova aprovação</strong><small>Validar despesas</small></span><ArrowUpRight size={16} /></a><a href="/faturacao"><span className="quick-icon"><FileText size={18} /></span><span><strong>Emitir fatura</strong><small>Faturação de hospedagem</small></span><ArrowUpRight size={16} /></a></div></section>
    </div>
    <p className="dashboard-footnote">Os indicadores respeitam o âmbito da empresa e as permissões RLS do utilizador autenticado.</p>
  </div>;
}
function money(value: number, currency: string) { return new Intl.NumberFormat("pt-PT", { style: "currency", currency: currency || "AOA", maximumFractionDigits: 0 }).format(value || 0); }
