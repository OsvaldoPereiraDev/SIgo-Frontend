import { notFound } from "next/navigation";
import { modules, type ModuleKey } from "@/lib/modules";
import { ModuleWorkspace } from "@/components/module-workspace";
import { getTenantContext } from "@/lib/tenant";

export default async function ModulePage({ params, searchParams }: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const [{ module }, search] = await Promise.all([params, searchParams]);
  if (!(module in modules)) notFound();
  const key = module as ModuleKey;
  const config = modules[key];
  const Icon = config.icon;
  const tenant = await getTenantContext();
  return <div className="module-page">
    <div className="page-heading"><div className="page-icon"><Icon size={21} /></div><div><span className="eyebrow">MÓDULO SIgo</span><h1>{config.title}</h1><p>{config.description}</p></div></div>
    <ModuleWorkspace moduleKey={key} currency={tenant.currency} companyId={tenant.companyId} userId={tenant.userId} role={tenant.role} reportView={search.view || "ocupacao"} />
  </div>;
}
