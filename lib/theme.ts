import { create } from "zustand";

export type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
  /** Sync store state with the class the no-FOUC script already applied. */
  sync: () => void;
}

function applyTheme(t: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", t === "dark");
  try {
    localStorage.setItem("moneygement-theme", t);
  } catch {}
}

export const useTheme = create<ThemeState>((set, get) => ({
  theme: "light",
  setTheme: (t) => {
    applyTheme(t);
    set({ theme: t });
  },
  toggle: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),
  sync: () => {
    if (typeof document === "undefined") return;
    set({
      theme: document.documentElement.classList.contains("dark")
        ? "dark"
        : "light",
    });
  },
}));
