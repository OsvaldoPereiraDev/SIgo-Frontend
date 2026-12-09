"use client";
import { create } from "zustand";

type UIState = {
  sidebarOpen: boolean;
  darkMode: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  darkMode: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleTheme: () => set((state) => {
    const darkMode = !state.darkMode;
    if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", darkMode);
    return { darkMode };
  }),
  setTheme: (darkMode) => set({ darkMode })
}));
