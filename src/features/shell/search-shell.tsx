"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { SearchBar } from "@/components/ui/search-bar";
import { Chip } from "@/components/ui/chip";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import { EmptyState, LoadingIndicator } from "@/components/ui/feedback";
import { useShellSearch } from "@/hooks/use-shell-data";

const FILTERS = ["All", "Favorites", "Product", "AI", "Business"] as const;

export function SearchShell() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("All");
  const { results, loading } = useShellSearch(query, filter);

  return (
    <>
      <AppHeader />
      <main className="space-y-4">
        <SearchBar value={query} onChange={setQuery} placeholder='Try "reminder" or "overlay"…' />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
              {f}
            </Chip>
          ))}
        </div>

        <Typography variant="caption">
          {query ? "Keyword preview (IndexedDB)" : "Browse library"}
        </Typography>

        {loading ? (
          <LoadingIndicator label="Searching" />
        ) : results.length === 0 ? (
          <EmptyState title="No matches" description="Try a broader search term." />
        ) : (
          <div className="space-y-3">
            {results.map((idea) => (
              <Card key={idea.id}>
                <CardContent className="py-4">
                  <Typography variant="subtitle">{idea.title}</Typography>
                  <Typography variant="body" className="mt-1 text-[var(--muted)]">
                    {idea.summary}
                  </Typography>
                  <div className="mt-2 flex gap-2">
                    <Badge>{idea.tag}</Badge>
                    <Badge variant="primary">{idea.score.toFixed(1)}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
