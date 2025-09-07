
"use client";

import { useEffect } from 'react';
import { useUser } from '@/hooks/use-user';
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from 'next-themes'

type AppThemeProviderProps = {
  children: React.ReactNode;
};

function ThemeSync() {
  const { profile, loading } = useUser();
  const { theme, setTheme, systemTheme } = useNextTheme();

  // Effect to sync theme from Firebase profile to next-themes
  useEffect(() => {
    if (!loading && profile && profile.theme) {
        if(profile.theme !== theme) {
            setTheme(profile.theme);
        }
    }
  }, [profile, loading, setTheme, theme]);
  
  // Effect to apply custom data-theme attribute for CSS variables
  useEffect(() => {
    const root = window.document.documentElement;
    const currentTheme = theme === 'system' ? systemTheme : theme;
    
    // Remove old theme attribute if it exists
    root.removeAttribute('data-theme');

    if (currentTheme && currentTheme.startsWith('theme-')) {
        // All our custom themes are dark-based, so ensure the dark class is present
        root.classList.add('dark');
        root.setAttribute('data-theme', currentTheme);
    } else {
        // For default 'light' or 'dark' themes, let next-themes handle the class
        // and ensure no data-theme attribute is present.
         root.classList.remove('dark');
         if (currentTheme === 'dark') {
            root.classList.add('dark');
         }
    }
  }, [theme, systemTheme]);

  return null; // This component doesn't render anything itself
}

// This is our main provider that will wrap the application
export function ThemeProvider({ children }: AppThemeProviderProps) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
            <ThemeSync />
            {children}
        </NextThemesProvider>
    )
}

// Re-export useTheme from next-themes so other components can use it
export { useTheme } from 'next-themes';
