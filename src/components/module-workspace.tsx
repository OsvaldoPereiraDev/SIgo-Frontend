"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ModuleKey } from "@/lib/modules";
import { modules } from "@/lib/modules";
import { RefreshCw, Search, UploadCloud, Trash2, RotateCcw, Eye, Plus, CheckCircle2 } from "lucide-react";

type Row = Record<string, any>;
const reports: Record<string, { table: string; title: string; fields: string[] }> = {
  ocupacao: { table: "vw_ocupacao_base", title: "Ocupação por alojamento", fields: ["alojamento","camas_operacionais","camas_ocupadas","camas_disponiveis","taxa_ocupacao"] },
  disponibilidade: { table: "vw_disponibilidade_camas", title: "Disponibilidade de camas", fields: ["alojamento","quarto","numero_cama","tipo_cama","estado","hospede"] },
  custos: { table: "vw_custos_alojamento", title: "Custos por alojamento", fields: ["alojamento","mes","quantidade_despesas","custo_total","total_pago","saldo_pendente","moeda"] },
  faturacao: { table: "vw_faturacao_cliente", title: "Faturação por cliente", fields: ["referencia","cliente","contrato","status_fatura","data_emissao","data_vencimento","valor_total","valor_recebido","saldo_em_aberto","moeda"] },
  despesas: { table: "vw_despesas_centro_custo", title: "Despesas por centro de custo", fields: ["centro_custo","mes","quantidade_despesas","valor_total","valor_pago","valor_em_aberto","moeda"] }
};
export function ModuleWorkspace({ moduleKey, currency, companyId, userId, role, reportView = "ocupacao" }: {
  moduleKey: ModuleKey; currency: string; companyId: string; userId: string; role: string; reportView?: string
}) {
  const config = modules[moduleKey];
  const report = moduleKey === "relatorios" ? reports[reportView] || reports.ocupacao : null;
  const source = report?.table || config.table;
  const [rows,setRows] = useState<Row[]>([]);
  const [choices,setChoices] = useState<Record<string,Row[]>>({});
  const [query,setQuery] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [trash,setTrash] = useState(false);
  const [values,setValues] = useState<Record<string,string>>({});
  const [category,setCategory] = useState("outro");
  const [loading,setLoading] = useState(true);
  const set = (k:string,v:string) => setValues(old => ({...old,[k]:v}));
  const load = useCallback(async () => {
    setLoading(true); const db=createClient();
    if(source) {
      let q:any=(db.from as any)(source).select("*").limit(150);
      if(["documento","fornecedor"].includes(source)) q=trash?q.not("deleted_at","is",null):q.is("deleted_at",null);
      const {data,error}=await q;
      if(error) setMessage(error.message); else {
        let list=(data||[]) as Row[];
        if(moduleKey==="fotografias" && list.length) {
          const bucket=process.env.NEXT_PUBLIC_DOCUMENTS_BUCKET||"sigo-documentos";
          list=await Promise.all(list.map(async r=>{const {data:s}=await db.storage.from(bucket).createSignedUrl(r.storage_key,300);return {...r,preview_url:s?.signedUrl||""};}));
        }
        setRows(list);
      }
    } else setRows([]);
    const names=["reserva","hospedagem","vw_disponibilidade_camas","fornecedor","centro_custo","tipo_despesa","contrato","hospede","cama","vw_faturacao_cliente","despesa"];
    const results=await Promise.all(names.map(n=>(db.from(n) as any).select("*").limit(150)));
    const map:Record<string,Row[]>={}; names.forEach((n,i)=>map[n]=(results[i].data||[]) as Row[]); setChoices(map); setLoading(false);
  },[source,trash,moduleKey]);
  useEffect(()=>{void load();},[load]);
  useEffect(()=>{if(!source||source.startsWith("vw_"))return;const db=createClient();const c=db.channel(`sigo:${companyId}:${source}`).on("postgres_changes",{event:"*",schema:"public",table:source},()=>void load()).subscribe();return()=>{void db.removeChannel(c);};},[source,companyId,load]);
  const filtered=useMemo(()=>rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase())),[rows,query]);
  const rpc=async(name:string,args:Record<string,unknown>,success:string)=>{setBusy(true);const {error}=await createClient().rpc(name,args);setBusy(false);setMessage(error?.message||success);if(!error){setValues({});await load();}};
  const options=(name:string,label:string,rows:Row[],valueKey="id",labelKey="nome")=><label>{label}<select value={values[name]||""} onChange={e=>set(name,e.target.value)}><option value="">Selecionar...</option>{rows.map(r=><option key={r[valueKey]} value={r[valueKey]}>{r[labelKey]||r.nome||r.id}</option>)}</select></label>;
  const field=(name:string,label:string,type="text")=><label>{label}<input type={type} value={values[name]||""} onChange={e=>set(name,e.target.value)}/></label>;
  const btn=(label:string,action:()=>void,disabled=false)=><button className="button button-primary" disabled={busy||disabled} onClick={action}>{label}</button>;
  async function upload(file?:File) {
    if(!file)return;if(file.size>20*1024*1024){setMessage("O ficheiro ultrapassa 20 MB.");return;}
    if(moduleKey==="fotografias"&&!values.entity_id){setMessage("Informe o ID da entidade.");return;}
    setBusy(true);const db=createClient();const bucket=process.env.NEXT_PUBLIC_DOCUMENTS_BUCKET||"sigo-documentos";
    const path=`${companyId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
    const up=await db.storage.from(bucket).upload(path,file,{contentType:file.type});
    if(up.error){setBusy(false);setMessage(up.error.message);return;}
    const table=moduleKey==="fotografias"?"registo_fotografico":"documento";
    const payload=moduleKey==="fotografias"?{empresa_id:companyId,entidade_tipo:values.entity_type||"hospedagem",entidade_id:values.entity_id,storage_key:path,nome_original:file.name,mime_type:file.type,tamanho_bytes:file.size,tipo_registo:"geral",anexado_por_id:userId}:{empresa_id:companyId,anexado_por_id:userId,nome_original:file.name,storage_key:path,tamanho_bytes:file.size,categoria:category,mime_type:file.type,entidade_tipo:values.entity_type||null,entidade_id:values.entity_id||null};
    const {error}=await (db.from(table) as any).insert(payload);if(error)await db.storage.from(bucket).remove([path]);setBusy(false);setMessage(error?.message||"Ficheiro associado.");await load();
  }
  async function softDelete(row:Row){const db=createClient();const {error}=await (db.from(source!) as any).update({deleted_at:trash?null:new Date().toISOString(),deleted_by:trash?null:userId}).eq("id",row.id);setMessage(error?.message||(trash?"Registo restaurado.":"Registo movido para a lixeira."));await load();}
  async function openFile(path:string){const {data,error}=await createClient().storage.from(process.env.NEXT_PUBLIC_DOCUMENTS_BUCKET||"sigo-documentos").createSignedUrl(path,60);if(error)setMessage(error.message);else if(data?.signedUrl)window.open(data.signedUrl,"_blank","noopener,noreferrer");}
  const management=["admin","manager","super_admin"].includes(role);
  return <div className="module-stack">
    <div className="module-toolbar"><div className="search-field"><Search size={16}/><input placeholder="Pesquisar registos..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="button button-secondary" onClick={()=>void load()}><RefreshCw size={15}/> Atualizar</button>
    {["documentos","fotografias"].includes(moduleKey)&&<label className="button button-primary upload-button"><UploadCloud size={16}/> Carregar ficheiro<input hidden type="file" accept={moduleKey==="fotografias"?"image/*":undefined} onChange={e=>void upload(e.target.files?.[0])}/></label>}
    {["documentos","fornecedores"].includes(moduleKey)&&<button className="button button-secondary" onClick={()=>setTrash(!trash)}>{trash?<RotateCcw size={15}/>:<Trash2 size={15}/>} {trash?"Ativos":"Lixeira"}</button>}</div>
    {message&&<div className="notice notice-info">{message}</div>}
    {moduleKey==="check-in"&&<section className="action-panel"><div><h3>Registar check-in</h3><p>Selecione uma reserva confirmada.</p></div><div className="action-fields">{options("reserva","Reserva",choices.reserva||[],"id","id")}{btn("Confirmar check-in",()=>void rpc("registar_checkin",{p_reserva_id:values.reserva},"Check-in registado."),!values.reserva)}</div></section>}
    {moduleKey==="transferencias"&&<section className="action-panel"><div><h3>Transferir cama</h3></div><div className="action-fields">{options("stay","Hospedagem",choices.hospedagem||[],"id","id")}{options("bed","Cama disponível",choices.vw_disponibilidade_camas||[],"cama_id","numero_cama")}{field("reason","Motivo")}{btn("Confirmar transferência",()=>void rpc("transferir_cama",{p_hospedagem_id:values.stay,p_cama_destino_id:values.bed,p_motivo:values.reason},"Transferência registada."),!values.stay||!values.bed||!values.reason)}</div></section>}
    {moduleKey==="checkout"&&<section className="action-panel"><div><h3>Registar checkout</h3></div><div className="action-fields">{options("stay","Hospedagem ativa",choices.hospedagem||[])}{field("reason","Motivo")}{btn("Registar checkout",()=>void rpc("registar_checkout",{p_hospedagem_id:values.stay,p_motivo:values.reason},"Checkout registado."),!values.stay||!values.reason)}</div></section>}
    {moduleKey==="despesas"&&<section className="action-panel"><div><h3>Nova despesa</h3><p>O total é calculado pelo trigger do banco.</p></div><div className="action-fields">{field("descricao","Descrição")}{field("valor_bruto","Valor bruto","number")}{field("valor_imposto","Imposto","number")}{field("data_despesa","Data","date")}{options("tipo_despesa_id","Tipo de despesa",choices.tipo_despesa||[])}{options("fornecedor_id","Fornecedor",choices.fornecedor||[])}{options("contrato_id","Contrato",choices.contrato||[])}{options("centro_custo_id","Centro de custo",choices.centro_custo||[])}{field("observacoes","Observações")}{btn("Registar despesa",()=>{const db=createClient();setBusy(true);void db.from("despesa").insert({descricao:values.descricao,tipo_despesa_id:values.tipo_despesa_id,fornecedor_id:values.fornecedor_id||null,contrato_id:values.contrato_id||null,centro_custo_id:values.centro_custo_id||null,valor_bruto:Number(values.valor_bruto),valor_imposto:Number(values.valor_imposto||0),data_despesa:values.data_despesa||new Date().toISOString().slice(0,10),moeda:currency,observacoes:values.observacoes||null}).then(({error})=>{setBusy(false);setMessage(error?.message||"Despesa registada.");void load();});},!values.descricao||!values.tipo_despesa_id||Number(values.valor_bruto)<=0)}</div></section>}
    {moduleKey==="fornecedores"&&<section className="action-panel"><div><h3>Novo fornecedor</h3></div><div className="action-fields">{field("nome","Nome")}{field("nif","NIF")}{field("email","E-mail","email")}{field("telefone","Telefone")}{field("categoria","Categoria")}{btn("Guardar fornecedor",()=>{const db=createClient();setBusy(true);void db.from("fornecedor").insert({empresa_id:companyId,nome:values.nome,nif:values.nif||null,email:values.email||null,telefone:values.telefone||null,categoria:values.categoria||null,created_by:userId}).then(({error})=>{setBusy(false);setMessage(error?.message||"Fornecedor registado.");void load();});},!values.nome)}</div></section>}
    {moduleKey==="faturacao"&&management&&<section className="action-panel"><div><h3>Emitir fatura de hospedagem</h3></div><div className="action-fields">{options("stay","Hospedagem concluída",choices.hospedagem||[])}{field("due","Vencimento","date")}{btn("Emitir fatura",()=>void rpc("emitir_fatura_hospedagem",{p_hospedagem_id:values.stay,p_data_vencimento:values.due?new Date(values.due+"T12:00:00").toISOString():null},"Fatura emitida."),!values.stay||!values.due)}</div></section>}
    {moduleKey==="pagamentos"&&<section className="action-panel"><div><h3>Registar recebimento</h3></div><div className="action-fields">{options("invoice","Fatura",choices.vw_faturacao_cliente||[],"fatura_id","referencia")}{field("amount","Valor","number")}{field("method","Método")}{field("reference","Referência")}{btn("Registar pagamento",()=>void rpc("registar_pagamento_fatura",{p_fatura_id:values.invoice,p_valor:Number(values.amount),p_metodo:values.method,p_referencia:values.reference||null,p_observacoes:null},"Pagamento registado."),!values.invoice||Number(values.amount)<=0||!values.method)}</div></section>}
    {(moduleKey==="documentos"||moduleKey==="fotografias")&&<section className="action-panel"><div><h3>Associar ficheiro</h3><p>O bucket privado sigo-documentos precisa estar criado no Supabase.</p></div><div className="action-fields">{field("entity_type","Tipo de entidade")}{field("entity_id","ID da entidade")}{moduleKey==="documentos"&&<label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}><option value="outro">Outro</option><option value="contrato">Contrato</option><option value="fatura">Fatura</option><option value="identificacao">Identificação</option><option value="recibo">Recibo</option></select></label>}</div></section>}
    {moduleKey==="relatorios"&&<div className="report-shortcuts">{Object.entries(reports).map(([k,v])=><a key={k} className={reportView===k?"report-active":""} href={`/relatorios?view=${k}`}>{v.title}</a>)}</div>}
    <section className="data-card"><div className="data-card-head"><div><h3>{report?.title|| (trash?"Lixeira":"Registos recentes")}</h3><p>{filtered.length} registo(s)</p></div><span className="live-tag"><i/> Atualização ativa</span></div>
    {loading?<div className="empty-state">A carregar...</div>:!filtered.length?<div className="empty-state"><CheckCircle2 size={22}/>Sem registos disponíveis.</div>:moduleKey==="fotografias"?<div className="photo-grid">{filtered.map((r,i)=><article className="photo-card" key={r.id||i}>{r.preview_url?<img src={r.preview_url} alt={r.legenda||r.nome_original||"Fotografia"}/>:<div className="photo-placeholder"/>}<div><strong>{r.legenda||r.nome_original}</strong><button className="button button-secondary" onClick={()=>void openFile(r.storage_key)}><Eye size={13}/> Abrir</button></div></article>)}</div>:<div className="table-scroll"><table><thead><tr>{(report?.fields||config.columns).map(f=><th key={f}>{f.replaceAll("_"," ")}</th>)}{["documentos","fornecedores"].includes(moduleKey)&&<th>Ações</th>}</tr></thead><tbody>{filtered.map((r,i)=><tr key={r.id||i}>{(report?.fields||config.columns).map(f=><td key={f}>{r[f]===null||r[f]===undefined?"—":String(r[f])}</td>)}{moduleKey==="documentos"&&<td><button className="button button-secondary" onClick={()=>void openFile(r.storage_key)}>Abrir</button> <button className="button button-danger" onClick={()=>void softDelete(r)}>{trash?"Restaurar":"Lixeira"}</button></td>}{moduleKey==="fornecedores"&&<td><button className="button button-danger" onClick={()=>void softDelete(r)}>{trash?"Restaurar":"Lixeira"}</button></td>}</tr>)}</tbody></table></div>}</section>
  </div>;
}
