import { getTenantContext } from "@/lib/tenant";
import { ShieldCheck, Building2, Users, SlidersHorizontal } from "lucide-react";

export default async function SettingsPage() {
  const tenant = await getTenantContext();
  return <div className="dashboard-stack"><div className="page-heading"><div className="page-icon"><SlidersHorizontal size={21} /></div><div><span className="eyebrow">SISTEMA</span><h1>Configurações</h1><p>Preferências e contexto de acesso do espaço de trabalho.</p></div></div>
    <div className="settings-grid"><article className="panel setting-card"><Building2 /><span>Empresa ativa</span><strong>{tenant.companyName}</strong><small>Contexto determinado pela associação do utilizador no Supabase.</small></article><article className="panel setting-card"><Users /><span>Utilizador</span><strong>{tenant.userName}</strong><small>Papel: {tenant.role}</small></article><article className="panel setting-card"><ShieldCheck /><span>Segurança</span><strong>RLS ativo</strong><small>O banco de dados aplica isolamento por empresa.</small></article></div>
  </div>;
}
