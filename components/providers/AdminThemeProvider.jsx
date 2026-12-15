"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { dashboardThemes } from "@/config/themes";

const AdminThemeContext = createContext(null);
const STORAGE_KEY = "hajjicare-dashboard-theme";
const CHANGE_EVENT = "hajjicare:dashboard-theme-change";
const DEFAULT_THEME = "default";

function getThemeSnapshot() {
  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    return savedTheme && dashboardThemes[savedTheme]
      ? savedTheme
      : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function getServerThemeSnapshot() {
  return DEFAULT_THEME;
}

function subscribeToTheme(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export default function AdminThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const setTheme = useCallback((nextTheme) => {
    const resolvedTheme =
      typeof nextTheme === "function" ? nextTheme(getThemeSnapshot()) : nextTheme;

    if (!dashboardThemes[resolvedTheme]) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, resolvedTheme);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Keep the current theme if browser storage is unavailable.
    }
  }, []);

  const themeConfig = dashboardThemes[theme] || dashboardThemes[DEFAULT_THEME];
  const style = useMemo(
    () => ({
      "--admin-primary": themeConfig.primary,
      "--admin-background": themeConfig.background,
      "--admin-surface": themeConfig.surface,
      "--admin-foreground": themeConfig.foreground,
    }),
    [themeConfig]
  );
  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <AdminThemeContext.Provider value={value}>
      <div
        style={style}
        className="min-h-screen bg-[var(--admin-background)] text-[var(--admin-foreground)]"
      >
        {children}
      </div>
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);

  if (!context) {
    throw new Error("useAdminTheme must be used inside AdminThemeProvider.");
  }

  return context;
}
