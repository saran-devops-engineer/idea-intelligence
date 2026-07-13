"use client";

import { useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { Typography } from "@/components/ui/typography";
import { LoadingIndicator } from "@/components/ui/feedback";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { assertDatabaseReady } from "@/infrastructure/db/dexie";
import type { AppSettings } from "@/domain/entities/settings";
import type { InterviewDepth } from "@/domain/schemas/interview";
import type { LlmProviderId, ThemeMode } from "@/domain/types/ids";
import { useTheme } from "@/providers/theme-provider";

const THEMES: ThemeMode[] = ["system", "light", "dark"];
const LLM_PROVIDERS: LlmProviderId[] = ["mock", "openai", "anthropic", "gemini", "ollama"];
const DEPTHS: InterviewDepth[] = ["light", "standard", "deep"];

export function SettingsShell() {
  const { theme, setTheme, ready } = useTheme();
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await assertDatabaseReady();
        const value = await services.settings.get();
        if (!cancelled) setSettings(value);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [services.settings]);

  const save = async (patch: Partial<AppSettings>) => {
    if (!settings) return;
    setSaving(true);
    try {
      const next = await services.settings.save({ ...settings, ...patch });
      setSettings(next);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <>
        <AppHeader showThemeToggle={false} />
        <LoadingIndicator label="Loading settings" />
      </>
    );
  }

  return (
    <>
      <AppHeader showThemeToggle={false} />
      <main className="space-y-6">
        <Section title="Appearance">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {THEMES.map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={theme === value ? "default" : "secondary"}
                  disabled={!ready || saving}
                  onClick={() => setTheme(value)}
                >
                  {value}
                </Button>
              ))}
            </CardContent>
          </Card>
        </Section>

        <Section title="AI">
          <Card>
            <CardHeader>
              <CardTitle>Interview & providers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Typography variant="caption" className="text-[var(--muted)]">
                  LLM provider
                </Typography>
                <div className="mt-2 flex flex-wrap gap-2">
                  {LLM_PROVIDERS.map((provider) => (
                    <Button
                      key={provider}
                      size="sm"
                      variant={settings.llmProvider === provider ? "default" : "secondary"}
                      disabled={saving}
                      onClick={() => void save({ llmProvider: provider })}
                    >
                      {provider}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Typography variant="caption" className="text-[var(--muted)]">
                  Interview depth
                </Typography>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DEPTHS.map((depth) => (
                    <Button
                      key={depth}
                      size="sm"
                      variant={settings.interviewDepth === depth ? "default" : "secondary"}
                      disabled={saving}
                      onClick={() => void save({ interviewDepth: depth })}
                    >
                      {depth}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Typography variant="body">Offline mode (mock AI)</Typography>
                <Button
                  size="sm"
                  variant={settings.offlineMode ? "default" : "secondary"}
                  disabled={saving}
                  onClick={() => void save({ offlineMode: !settings.offlineMode })}
                >
                  {settings.offlineMode ? "On" : "Off"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </Section>

        <Typography variant="caption" className="block text-center text-[var(--muted)]">
          Server API keys stay in environment variables — never stored in the browser.
        </Typography>
      </main>
    </>
  );
}
