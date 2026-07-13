"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun, Monitor } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { useTheme } from "@/providers/theme-provider";
import type { ThemeMode } from "@/domain/types/ids";
import { cn } from "@/lib/utils";

const titles: Record<string, string> = {
  "/": "Home",
  "/record": "Record",
  "/search": "Search",
  "/library": "Library",
  "/settings": "Settings",
};

export function AppHeader({
  title,
  action,
  showThemeToggle = true,
  className,
}: {
  title?: string;
  action?: ReactNode;
  showThemeToggle?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const { theme, setTheme, ready } = useTheme();
  const resolvedTitle = title ?? titles[pathname] ?? "Idea Intelligence";

  const cycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const idx = order.indexOf(theme);
    const next = order[(idx + 1) % order.length] ?? "system";
    setTheme(next);
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <header
      className={cn(
        "sticky top-0 z-30 -mx-4 mb-4 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_85%,transparent)] px-4 py-3 backdrop-blur-xl",
        className,
      )}
    >
      <h1 className="text-lg font-semibold tracking-tight">{resolvedTitle}</h1>
      <div className="flex items-center gap-1">
        {action}
        {showThemeToggle ? (
          <IconButton
            aria-label={`Theme: ${theme}. Tap to change.`}
            onClick={cycleTheme}
            disabled={!ready}
          >
            <ThemeIcon className="h-5 w-5" />
          </IconButton>
        ) : null}
      </div>
    </header>
  );
}
