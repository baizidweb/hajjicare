"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { storefrontThemes } from "@/config/themes";

const StorefrontThemeContext = createContext(null);
const STORAGE_KEY = "hajjicare-storefront-theme";
const CHANGE_EVENT = "hajjicare:storefront-theme-change";
const DEFAULT_THEME = "emeraldGold";

function getThemeSnapshot() {
  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    return savedTheme && storefrontThemes[savedTheme]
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

export default function StorefrontThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const setTheme = useCallback((nextTheme) => {
    const resolvedTheme =
      typeof nextTheme === "function" ? nextTheme(getThemeSnapshot()) : nextTheme;

    if (!storefrontThemes[resolvedTheme]) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, resolvedTheme);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Keep the current theme if browser storage is unavailable.
    }
  }, []);

  const themeConfig = storefrontThemes[theme] || storefrontThemes[DEFAULT_THEME];
  const style = useMemo(
    () => ({
      "--store-primary": themeConfig.primary,
      "--store-accent": themeConfig.accent,
      "--store-background": themeConfig.background,
      "--store-foreground": "#222222",
    }),
    [themeConfig]
  );
  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <StorefrontThemeContext.Provider value={value}>
      <div
        style={style}
        className="min-h-screen bg-[var(--store-background)] text-[var(--store-foreground)]"
      >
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
