
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser } from '@/hooks/use-user';

type Theme = "dark" | "light" | "system" | string;

type ThemeProviderProps = {
  children: React.ReactNode;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { profile, loading } = useUser();
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'system';
    return localStorage.getItem("theme") || "system";
  });

  useEffect(() => {
    if (!loading && profile && profile.theme) {
      setThemeState(profile.theme);
    }
  }, [profile, loading]);
  

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    let effectiveTheme = theme;
    if (theme === "system") {
      effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }

    if (effectiveTheme.startsWith('theme-')) {
        root.classList.add('dark'); // All custom themes use dark mode as base
        root.setAttribute('data-theme', effectiveTheme);
    } else {
        root.classList.add(effectiveTheme);
        root.removeAttribute('data-theme');
    }
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem("theme", newTheme);
    }
    setThemeState(newTheme);
  }, []);

  const value = {
    theme,
    setTheme,
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};
