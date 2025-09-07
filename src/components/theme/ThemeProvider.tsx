
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser } from '@/hooks/use-user';
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from 'next-themes'

type Theme = "dark" | "light" | "system" | string;

type AppThemeProviderProps = {
  children: React.ReactNode;
};

type AppThemeContextType = {
  theme: Theme | undefined;
  setTheme: (theme: Theme) => void;
};

const AppThemeContext = createContext<AppThemeContextType>({
    theme: "system",
    setTheme: () => null,
});

// This is our custom provider that will wrap NextThemesProvider
export function ThemeProvider({ children }: AppThemeProviderProps) {
    return <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>{children}</NextThemesProvider>
}

// This is the hook that our components will use
export const useTheme = () => {
  const { profile, loading } = useUser();
  const { theme, setTheme, systemTheme } = useNextTheme();

  useEffect(() => {
    if (!loading && profile && profile.theme) {
        // If the profile theme is different from the current next-themes theme, update it.
        // This syncs the theme from Firestore to the UI.
        if(profile.theme !== theme) {
            setTheme(profile.theme);
        }
    }
  }, [profile, loading, setTheme, theme]);
  
  // Apply the data-theme attribute for custom themes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme && theme.startsWith('theme-')) {
        // All our custom themes are dark-based, so ensure the dark class is present
        root.classList.add('dark');
        root.setAttribute('data-theme', theme);
    } else {
        root.removeAttribute('data-theme');
        // Let next-themes handle light/dark/system classes.
        // It will remove 'dark' if the theme is 'light'.
    }
  }, [theme, systemTheme]);

  return { theme, setTheme };
};
