import { AppShell } from "@/components/app-shell";
import { getTenantContext } from "@/lib/tenant";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getTenantContext();
  return <AppShell tenant={tenant}>{children}</AppShell>;
}
