"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, BookOpen } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { TabNav } from "@/components/layout/tab-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Typography } from "@/components/ui/typography";
import { EmptyState, LoadingIndicator } from "@/components/ui/feedback";
import { useLibraryTab } from "@/hooks/use-shell-data";
import { TranscriptionStatusBadge } from "@/features/transcription/components/transcription-status-badge";
import { APP_ROUTES } from "@/constants/navigation";

const TABS = [
  { id: "all" as const, label: "All" },
  { id: "pinned" as const, label: "Pinned" },
  { id: "archived" as const, label: "Archived" },
];

export function LibraryShell() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const { items, loading } = useLibraryTab(tab);

  return (
    <>
      <AppHeader />
      <main className="space-y-4">
        <TabNav tabs={TABS} value={tab} onChange={setTab} />

        <Typography variant="body" className="text-[var(--muted)]">
          {loading ? "Loading…" : `${items.length} ideas`}
        </Typography>

        {loading ? (
          <LoadingIndicator label="Loading library" />
        ) : (
          <div className="space-y-3">
            {items.length === 0 ? (
              <EmptyState
                title={tab === "archived" ? "No archived ideas" : "Nothing here yet"}
                description={
                  tab === "archived"
                    ? "Archived ideas will appear in this tab."
                    : "Pinned ideas show up when you favorite or pin them."
                }
              />
            ) : (
              items.map((idea) => (
                <Card key={idea.id}>
                  <CardContent className="flex items-start justify-between gap-3 py-4">
                    <div>
                      <Typography variant="subtitle">{idea.title}</Typography>
                      <Typography variant="body" className="mt-1 text-[var(--muted)]">
                        {idea.summary}
                      </Typography>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="primary">{idea.tag}</Badge>
                        <Typography variant="caption">{idea.updatedAtLabel}</Typography>
                        {idea.status === "transcribing" || idea.status === "recording" ? (
                          <TranscriptionStatusBadge ideaId={idea.id} showRetry />
                        ) : null}
                        {idea.status === "interviewing" ||
                        idea.status === "recording" ||
                        idea.status === "transcribing" ? (
                          <Link
                            href={APP_ROUTES.interview(idea.id)}
                            className="inline-flex items-center gap-1 text-xs text-[var(--primary)]"
                          >
                            <MessageSquare className="h-3 w-3" />
                            Interview
                          </Link>
                        ) : null}
                        {idea.status === "complete" || idea.status === "generating" ? (
                          <Link
                            href={APP_ROUTES.knowledge(idea.id)}
                            className="inline-flex items-center gap-1 text-xs text-[var(--primary)]"
                          >
                            <BookOpen className="h-3 w-3" />
                            Knowledge
                          </Link>
                        ) : null}
                      </div>
                    </div>
                    <span className="text-lg font-semibold text-[var(--primary)]">
                      {idea.score.toFixed(1)}
                    </span>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
