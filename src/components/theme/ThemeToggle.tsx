
"use client";

import * as React from "react";
import { Moon, Sun, Computer } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export default function ThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <div className="relative flex items-center rounded-full bg-secondary p-1">
      <div
        className={cn(
          "absolute h-7 w-7 rounded-full bg-background shadow-sm transition-transform",
          theme === "light" && "translate-x-0",
          theme === "dark" && "translate-x-8",
          theme === "system" && "translate-x-16"
        )}
      />
      <button
        onClick={() => setTheme("light")}
        className="relative z-10 rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Switch to light theme"
      >
        <Sun className={cn("h-4 w-4", theme === "light" && "text-primary")} />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className="relative z-10 rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Switch to dark theme"
      >
        <Moon className={cn("h-4 w-4", theme === "dark" && "text-primary")} />
      </button>
      <button
        onClick={() => setTheme("system")}
        className="relative z-10 rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Switch to system theme"
      >
        <Computer className={cn("h-4 w-4", theme === "system" && "text-primary")} />
      </button>
    </div>
  );
}
