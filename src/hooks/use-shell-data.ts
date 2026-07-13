"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { IdeaCardView, ShellStatsView } from "@/domain/read-models/idea-views";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { assertDatabaseReady } from "@/infrastructure/db/dexie";
import { seedProductionDatabase } from "@/data/seed/seed-database";
import { SEED_SUGGESTED_ACTIONS } from "@/data/seed/fixtures";
import { registerDevStorageTools } from "@/infrastructure/db/dev-tools";

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

interface ShellDataState {
  loading: boolean;
  error: string | null;
  recent: IdeaCardView[];
  favorites: IdeaCardView[];
  library: IdeaCardView[];
  stats: ShellStatsView;
  suggestedActions: readonly string[];
}

const emptyStats: ShellStatsView = { total: 0, today: 0, avgScore: 0, favorites: 0 };

async function ensureSeededInDev(): Promise<void> {
  if (process.env.NODE_ENV !== "development") return;
  const container = getAppContainer();
  await seedProductionDatabase(container.storage);
}

export function useShellData() {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [state, setState] = useState<ShellDataState>({
    loading: true,
    error: null,
    recent: [],
    favorites: [],
    library: [],
    stats: emptyStats,
    suggestedActions: SEED_SUGGESTED_ACTIONS,
  });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      await assertDatabaseReady();
      registerDevStorageTools();
      await ensureSeededInDev();

      const [recent, favorites, library, stats] = await Promise.all([
        services.ideaQueries.listRecent(10),
        services.ideaQueries.listFavorites(),
        services.ideaQueries.listLibrary(),
        services.ideaQueries.getStats(),
      ]);

      setState({
        loading: false,
        error: null,
        recent,
        favorites,
        library,
        stats,
        suggestedActions: SEED_SUGGESTED_ACTIONS,
      });
    } catch (error) {
      setState((s) => ({
        ...s,
        loading: false,
        error: error instanceof Error ? error.message : "Failed to load data",
      }));
    }
  }, [services]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { ...state, refresh };
}

export function useShellSearch(query: string, filter: string) {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [results, setResults] = useState<IdeaCardView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await assertDatabaseReady();
        await ensureSeededInDev();
        const cards = await services.ideaQueries.searchCards(query, filter);
        if (!cancelled) setResults(cards);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [services, query, filter]);

  return { results, loading };
}

export function useLibraryTab(tab: "all" | "pinned" | "archived") {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [items, setItems] = useState<IdeaCardView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await assertDatabaseReady();
        await ensureSeededInDev();
        const cards = await services.ideaQueries.listLibrary({
          pinnedOnly: tab === "pinned",
          archivedOnly: tab === "archived",
        });
        if (!cancelled) setItems(cards);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [services, tab]);

  return { items, loading };
}
