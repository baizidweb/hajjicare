"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { storefrontThemes } from "@/config/themes";

const StorefrontThemeContext = createContext(null);
const STORAGE_KEY = "hajjicare-storefront-theme";
const DEFAULT_THEME = "emeraldGold";

export default function StorefrontThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);

    if (savedTheme && storefrontThemes[savedTheme]) {
      setTheme(savedTheme);
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      window.localStorage.setItem(STORAGE_KEY, theme);
    }
  }, [theme, isLoaded]);

  const themeConfig = storefrontThemes[theme] || storefrontThemes[DEFAULT_THEME];

  const style = useMemo(() => ({
    "--store-primary": themeConfig.primary,
    "--store-accent": themeConfig.accent,
    "--store-background": themeConfig.background,
    "--store-foreground": "#222222",
  }), [themeConfig]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <StorefrontThemeContext.Provider value={value}>
      <div style={style} className="min-h-screen bg-[var(--store-background)] text-[var(--store-foreground)]">
        {children}
      </div>
    </StorefrontThemeContext.Provider>
  );
}

export function useStorefrontTheme() {
  const context = useContext(StorefrontThemeContext);

  if (!context) {
    throw new Error("useStorefrontTheme must be used inside StorefrontThemeProvider.");
  }

  return context;
}
