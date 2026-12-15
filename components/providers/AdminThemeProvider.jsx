"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dashboardThemes } from "@/config/themes";

const AdminThemeContext = createContext(null);
const STORAGE_KEY = "hajjicare-dashboard-theme";
const DEFAULT_THEME = "default";

export default function AdminThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);

    if (savedTheme && dashboardThemes[savedTheme]) {
      setTheme(savedTheme);
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      window.localStorage.setItem(STORAGE_KEY, theme);
    }
  }, [theme, isLoaded]);

  const themeConfig = dashboardThemes[theme] || dashboardThemes[DEFAULT_THEME];
  const style = useMemo(() => ({
    "--admin-primary": themeConfig.primary,
    "--admin-background": themeConfig.background,
    "--admin-surface": themeConfig.surface,
    "--admin-foreground": themeConfig.foreground,
  }), [themeConfig]);
  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <AdminThemeContext.Provider value={value}>
      <div style={style} className="min-h-screen bg-[var(--admin-background)] text-[var(--admin-foreground)]">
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
