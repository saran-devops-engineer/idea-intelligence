"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_SETTINGS, type AppSettings, type ThemeMode } from "@/domain/entities/settings";
import { saveSettings, useSettings } from "@/hooks/use-ideas";
import { seedSampleIdeasIfEmpty } from "@/application/services/seed";

interface AppContextValue {
  settings: AppSettings;
  setTheme: (theme: ThemeMode) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  ready: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  root.classList.toggle("dark", dark);
}

export function AppProviders({ children }: { children: ReactNode }) {
  const stored = useSettings();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void seedSampleIdeasIfEmpty();
  }, []);

  useEffect(() => {
    if (stored) {
      setSettings(stored);
      applyTheme(stored.theme);
      setReady(true);
    }
  }, [stored]);

  useEffect(() => {
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings.theme]);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      if (patch.theme) applyTheme(patch.theme);
      await saveSettings(next);
    },
    [settings],
  );

  const setTheme = useCallback(
    async (theme: ThemeMode) => {
      await updateSettings({ theme });
    },
    [updateSettings],
  );

  const value = useMemo(
    () => ({ settings, setTheme, updateSettings, ready }),
    [settings, setTheme, updateSettings, ready],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
