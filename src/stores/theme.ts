import { create } from "zustand";

export type Theme = "day" | "night";
export type ThemeMode = "system" | Theme;

const STORAGE_KEY = "eigenfolio-theme";

function getSystemTheme(): Theme {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "night";
  }
  return "day";
}

function readStoredMode(): ThemeMode {
  if (typeof localStorage !== "undefined") {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "day" || stored === "night" || stored === "system") {
        return stored;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
  return "system";
}

function resolveTheme(mode: ThemeMode): Theme {
  return mode === "system" ? getSystemTheme() : mode;
}

function applyTheme(mode: ThemeMode): Theme {
  const resolved = resolveTheme(mode);
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", resolved);
  }
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
  return resolved;
}

interface ThemeState {
  mode: ThemeMode;
  resolved: Theme;
  /** @deprecated Use `resolved` */
  theme: Theme;
  setMode: (mode: ThemeMode) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const initialMode = readStoredMode();
const initialResolved = resolveTheme(initialMode);
if (typeof document !== "undefined") {
  document.documentElement.setAttribute("data-theme", initialResolved);
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: initialMode,
  resolved: initialResolved,
  theme: initialResolved,
  setMode: (mode) => {
    const resolved = applyTheme(mode);
    set({ mode, resolved, theme: resolved });
  },
  setTheme: (theme) => {
    const resolved = applyTheme(theme);
    set({ mode: theme, resolved, theme: resolved });
  },
  toggleTheme: () => {
    const next: Theme = get().resolved === "day" ? "night" : "day";
    const resolved = applyTheme(next);
    set({ mode: next, resolved, theme: resolved });
  },
}));

if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", () => {
    const state = useThemeStore.getState();
    if (state.mode === "system") {
      const resolved = resolveTheme("system");
      document.documentElement.setAttribute("data-theme", resolved);
      useThemeStore.setState({ resolved, theme: resolved });
    }
  });
}
