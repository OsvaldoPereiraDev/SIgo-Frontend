import type { Metadata } from "next";
import "./globals.css";
import { ThemeInit } from "@/components/theme-init";

export const metadata: Metadata = {
  title: "SIgo — Gestão de alojamento",
  description: "Plataforma de gestão de alojamento empresarial."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt" suppressHydrationWarning><body><ThemeInit />{children}</body></html>;
}
