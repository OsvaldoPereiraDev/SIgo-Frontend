"use client";
import { useEffect } from "react";
import { useUIStore } from "@/store/ui-store";

export function ThemeInit() {
  const setTheme = useUIStore((s) => s.setTheme);
  useEffect(() => {
    const saved = localStorage.getItem("sigo-theme");
    const dark = saved === "dark";
    document.documentElement.classList.toggle("dark", dark);
    setTheme(dark);
  }, [setTheme]);
  return null;
}
