import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type TenantContext = {
  userId: string;
  userName: string;
  role: string;
  companyId: string;
  companyName: string;
  currency: string;
  tenantSlug: string | null;
};

export async function getTenantContext(): Promise<TenantContext> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // A empresa e o papel vêm da tabela de associação já existente.
  // Nunca usar user_metadata para autorizar acesso.
  const { data: membership, error } = await supabase
    .from("usuarios")
    .select("usuario_id, empresa_id, nome, role, ativo")
    .eq("usuario_id", user.id)
    .maybeSingle();

  if (error || !membership || !membership.ativo || !membership.empresa_id) {
    redirect("/login?error=membership");
  }

  const requestHeaders = await headers();
  const tenantSlug = requestHeaders.get("x-sigo-tenant") || null;

  const { data: company } = await supabase
    .from("empresa_mestra")
    .select("id, nome, moeda_padrao")
    .eq("id", membership.empresa_id)
    .maybeSingle();

  if (!company) redirect("/login?error=tenant");

  // Subdomínios só são aceites depois de a migração adicionar `slug`.
  // A associação autenticada continua a ser a autoridade para o tenant.
  if (tenantSlug) {
    const { data: slugCompany, error: slugError } = await supabase
      .from("empresa_mestra")
      .select("id, slug")
      .eq("slug", tenantSlug)
      .maybeSingle();
    if (slugError || !slugCompany || slugCompany.id !== membership.empresa_id) {
      redirect("/login?error=tenant_mismatch");
    }
  }

  return {
    userId: user.id,
    userName: membership.nome || user.email || "Utilizador",
    role: membership.role || "operador",
    companyId: company.id,
    companyName: company.nome,
    currency: company.moeda_padrao || "AOA",
    tenantSlug
  };
}
