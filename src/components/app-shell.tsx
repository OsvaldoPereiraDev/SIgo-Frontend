"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, Menu, Moon, Search, Sun, X, LogOut } from "lucide-react";
import { navigation } from "@/lib/modules";
import { useUIStore } from "@/store/ui-store";
import { Presence } from "@/components/presence";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

type Props = {
  children: React.ReactNode;
  tenant: { companyId: string; companyName: string; userId: string; userName: string; role: string };
};

export function AppShell({ children, tenant }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const closeSidebar = useUIStore((s) => s.closeSidebar);
  const darkMode = useUIStore((s) => s.darkMode);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const [searchOpen, setSearchOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const sections = [...new Set(navigation.map((item) => item.section))];

  return (
    <div className="app-frame">
      {sidebarOpen && <button aria-label="Fechar menu" className="mobile-scrim" onClick={closeSidebar} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">S</div>
          <div><strong>SIgo</strong><small>Gestão de alojamento</small></div>
          <button className="icon-button mobile-close" onClick={closeSidebar} aria-label="Fechar menu"><X size={18} /></button>
        </div>
        <div className="tenant-switch">
          <div className="tenant-avatar">{tenant.companyName.slice(0, 1).toUpperCase()}</div>
          <div className="tenant-copy"><span>ESPAÇO DE TRABALHO</span><strong>{tenant.companyName}</strong></div>
          <ChevronDown size={15} />
        </div>
        <nav className="side-nav">
          {sections.map((section) => (
            <div className="nav-section" key={section}>
              <div className="nav-label">{section}</div>
              {navigation.filter((item) => item.section === section).map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return <Link key={item.href} href={item.href} onClick={closeSidebar} className={`nav-link ${active ? "active" : ""}`}>
                  <Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>
                  {item.href === "/despesas" && <i className="nav-dot" />}
                </Link>;
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon">?</span><div><strong>Precisa de ajuda?</strong><small>Consulte o guia do SIgo</small></div></div>
          <div className="profile-row">
            <div className="profile-avatar">{tenant.userName.slice(0, 1).toUpperCase()}</div>
            <div className="profile-copy"><strong>{tenant.userName}</strong><small>{tenant.role}</small></div>
            <button className="icon-button" onClick={signOut} title="Terminar sessão" aria-label="Terminar sessão"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={toggleSidebar} aria-label="Abrir menu"><Menu size={20} /></button>
            <div className="breadcrumb"><span>SIgo</span><b>/</b><strong>{navigation.find((item) => item.href === pathname)?.label || "Visão geral"}</strong></div>
          </div>
          <div className="topbar-actions">
            {searchOpen && <input autoFocus className="top-search-input" placeholder="Pesquisar no SIgo..." onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)} />}
            <button className="icon-button" aria-label="Pesquisar" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} /></button>
            <Presence companyId={tenant.companyId} userId={tenant.userId} userName={tenant.userName} />
            <button className="icon-button notification-button" aria-label="Notificações"><Bell size={18} /><i /></button>
            <button className="icon-button theme-button" aria-label="Alternar tema" onClick={() => { toggleTheme(); localStorage.setItem("sigo-theme", darkMode ? "light" : "dark"); }}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
