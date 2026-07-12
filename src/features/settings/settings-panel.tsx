"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp } from "@/providers/app-provider";
import { ideaRepository, settingsRepository } from "@/hooks/use-ideas";
import { buildExportBundle, parseImportBundle } from "@/application/services/idea-factory";
import type { LlmProviderId, SpeechProviderId, ThemeMode } from "@/domain/entities/settings";

export function SettingsPanel() {
  const { settings, updateSettings, setTheme } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function exportJson() {
    const ideas = await ideaRepository.getAll();
    const settingsValue = await settingsRepository.get();
    const bundle = buildExportBundle(ideas, settingsValue);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `idea-intelligence-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Export downloaded.");
  }

  async function importJson(file: File) {
    const text = await file.text();
    const bundle = parseImportBundle(JSON.parse(text));
    await ideaRepository.replaceAll(bundle.ideas);
    if (bundle.settings) await settingsRepository.save(bundle.settings);
    setMessage(`Imported ${bundle.ideas.length} ideas.`);
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-28">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-500">Personal preferences. Data stays on this device.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>Monochrome with blue accents.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          {(["system", "light", "dark"] as ThemeMode[]).map((theme) => (
            <Button
              key={theme}
              size="sm"
              variant={settings.theme === theme ? "default" : "secondary"}
              onClick={() => void setTheme(theme)}
            >
              {theme}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>LLM Provider</CardTitle>
          <CardDescription>Server uses env keys. Offline mode forces mock.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["openai", "anthropic", "gemini", "ollama", "deepseek", "mock"] as LlmProviderId[]).map(
            (id) => (
              <Button
                key={id}
                size="sm"
                variant={settings.llmProvider === id ? "default" : "secondary"}
                onClick={() => void updateSettings({ llmProvider: id })}
              >
                {id}
              </Button>
            ),
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Speech Provider</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["openai-whisper", "browser", "mock"] as SpeechProviderId[]).map((id) => (
            <Button
              key={id}
              size="sm"
              variant={settings.speechProvider === id ? "default" : "secondary"}
              onClick={() => void updateSettings({ speechProvider: id })}
            >
              {id}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interview Depth</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {(["light", "standard", "deep"] as const).map((depth) => (
            <Button
              key={depth}
              size="sm"
              variant={settings.interviewDepth === depth ? "default" : "secondary"}
              onClick={() => void updateSettings({ interviewDepth: depth })}
            >
              {depth}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offline Mode</CardTitle>
          <CardDescription>Use local mock AI when APIs are unavailable.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant={settings.offlineMode ? "default" : "secondary"}
            onClick={() => void updateSettings({ offlineMode: !settings.offlineMode })}
          >
            {settings.offlineMode ? "Offline enabled" : "Offline disabled"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backup</CardTitle>
          <CardDescription>Plain JSON export / import. No proprietary format.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button onClick={() => void exportJson()}>Export JSON</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Import JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importJson(file);
            }}
          />
        </CardContent>
      </Card>

      {message ? <p className="text-sm text-zinc-500">{message}</p> : null}
    </div>
  );
}
