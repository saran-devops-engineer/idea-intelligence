"use client";

import { Button } from "@/components/ui/button";
import { EmptyState, Surface } from "@/components/ui/feedback";
import { useTheme } from "@/providers/theme-provider";
import type { ThemeMode } from "@/domain/types/ids";

const THEMES: ThemeMode[] = ["system", "light", "dark"];

export default function SettingsPlaceholderPage() {
  const { theme, setTheme, ready } = useTheme();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <Surface className="space-y-3">
        <p className="text-sm font-medium">Theme</p>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={theme === value ? "default" : "secondary"}
              disabled={!ready}
              onClick={() => void setTheme(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </Surface>
      <EmptyState
        title="Providers & backup later"
        description="LLM/speech provider pickers and export/import arrive with later phases. Theme persistence is live via Dexie settings."
      />
    </main>
  );
}
