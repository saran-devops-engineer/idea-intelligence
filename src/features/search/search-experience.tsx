"use client";

import { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { IdeaListItem } from "@/components/ideas/idea-list-item";
import { EmptyState, Spinner } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ideaRepository } from "@/hooks/use-ideas";
import { applyFilters, keywordSearch, type SearchResult } from "@/application/services/search-service";
import { cosineSimilarity } from "@/lib/utils";
import { useApp } from "@/providers/app-provider";
import type { Idea, IdeaCategory } from "@/domain/entities/idea";
import { useLiveQuery } from "dexie-react-hooks";

const CATEGORIES: Array<IdeaCategory | "all"> = [
  "all",
  "product",
  "business",
  "technical",
  "personal",
  "research",
  "other",
];

export function SearchExperience() {
  const { settings } = useApp();
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [category, setCategory] = useState<IdeaCategory | "all">("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [mode, setMode] = useState("Browse");
  const [loading, setLoading] = useState(false);

  const ideas = useLiveQuery(() => ideaRepository.getAll(), []) ?? [];

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const filtered = applyFilters(ideas, {
        favoritesOnly,
        category: category === "all" ? undefined : category,
      });

      if (!query.trim()) {
        if (!cancelled) {
          setResults(filtered.map((idea) => ({ idea, score: 1, mode: "filter" as const })));
          setMode("Browse");
        }
        return;
      }

      setLoading(true);
      try {
        const semantic = await trySemantic(filtered, query, settings.offlineMode ? "mock" : settings.llmProvider);
        if (!cancelled) {
          if (semantic.length > 0) {
            setResults(semantic);
            setMode("Semantic search");
          } else {
            setResults(keywordSearch(filtered, query));
            setMode("Keyword + conceptual matches");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [ideas, query, favoritesOnly, category, settings.offlineMode, settings.llmProvider]);

  const label = useMemo(() => mode, [mode]);

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-28">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Search</h1>
        <p className="text-sm text-zinc-500">Semantic search across your idea library.</p>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          className="pl-10"
          placeholder='Try “reminder” or “overlay”…'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Button
          size="sm"
          variant={favoritesOnly ? "default" : "secondary"}
          onClick={() => setFavoritesOnly((v) => !v)}
        >
          Favorites
        </Button>
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            size="sm"
            variant={category === c ? "default" : "secondary"}
            onClick={() => setCategory(c)}
          >
            {c}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
        <span>{label}</span>
        {loading ? <Spinner className="h-3.5 w-3.5" /> : null}
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Capture more ideas or try a broader concept word."
        />
      ) : (
        <div className="space-y-3">
          {results.map((r) => (
            <IdeaListItem key={r.idea.id} idea={r.idea} />
          ))}
        </div>
      )}
    </div>
  );
}

async function trySemantic(ideas: Idea[], query: string, provider: string): Promise<SearchResult[]> {
  const withEmbeddings = ideas.filter((i) => i.status === "complete" && i.embedding && i.embedding.length > 0);
  if (withEmbeddings.length === 0) return [];

  try {
    const res = await fetch("/api/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: [query], provider }),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { embeddings?: number[][] };
    const queryVec = data.embeddings?.[0];
    if (!queryVec) return [];

    return withEmbeddings
      .map((idea) => ({
        idea,
        score: cosineSimilarity(queryVec, idea.embedding!),
        mode: "semantic" as const,
      }))
      .sort((a, b) => b.score - a.score)
      .filter((r) => r.score > 0.15);
  } catch {
    return [];
  }
}
