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
import { DEFAULT_SETTINGS, type AppSettings } from "@/domain/entities/settings";
import type { ThemeMode } from "@/domain/types/ids";
import { getAppContainer } from "@/infrastructure/di/container";

interface ThemeContextValue {
  theme: ThemeMode;
  settings: AppSettings;
  setTheme: (theme: ThemeMode) => Promise<void>;
  ready: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: ThemeMode): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  root.classList.toggle("dark", dark);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const stored = await getAppContainer().storage.settings.get();
      if (cancelled) return;
      setSettings(stored);
      applyTheme(stored.theme);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings.theme]);

  const setTheme = useCallback(
    async (theme: ThemeMode) => {
      const next = { ...settings, theme };
      setSettings(next);
      applyTheme(theme);
      await getAppContainer().storage.settings.save(next);
    },
    [settings],
  );

  const value = useMemo(
    () => ({ theme: settings.theme, settings, setTheme, ready }),
    [settings, setTheme, ready],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
