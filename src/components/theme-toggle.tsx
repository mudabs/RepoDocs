"use client";

import { useTheme } from "next-themes";

import { useHydrated } from "~/hooks/use-hydrated";
import { cn } from "~/lib/utils";

interface ThemeToggleProps {
  className?: string;
  onToggle?: () => void;
}

export function ThemeToggle({ className, onToggle }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHydrated();
  const baseClassName =
    "text-sm font-medium text-[hsl(var(--foreground))] transition-colors duration-150 hover:text-[hsl(var(--neo-link))]";

  if (!mounted) {
    return (
      <button type="button" className={cn(baseClassName, className)}>
        Dark
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(isDark ? "light" : "dark");
        onToggle?.();
      }}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(baseClassName, className)}
    >
      {isDark ? "Light" : "Dark"}
    </button>
  );
}
