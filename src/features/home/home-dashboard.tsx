"use client";

import Link from "next/link";
import { IdeaListItem } from "@/components/ideas/idea-list-item";
import { FloatingRecordButton } from "@/components/layout/floating-record-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { useDrafts, useIdeas, useStats, useTodayIdeas } from "@/hooks/use-ideas";

export function HomeDashboard() {
  const recent = useIdeas();
  const drafts = useDrafts();
  const today = useTodayIdeas();
  const stats = useStats();

  return (
    <div className="mx-auto max-w-lg space-y-6 pb-32">
      <header className="pt-2">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-zinc-400">Idea Intelligence</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Capture understanding.</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
          Turn spontaneous voice notes into structured knowledge your future self can trust.
        </p>
      </header>

      <Link href="/record" className="block">
        <Button size="lg" className="h-16 w-full text-base">
          Quick Record
        </Button>
      </Link>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Ideas" value={String(stats.total)} />
        <Stat label="Today" value={String(today.length)} />
        <Stat label="Avg score" value={stats.avgScore ? stats.avgScore.toFixed(1) : "—"} />
      </div>

      {drafts[0] ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Continue Draft</h2>
          </div>
          <IdeaListItem idea={drafts[0]} />
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Today</h2>
          <Link href="/search" className="text-sm text-blue-600">
            Search
          </Link>
        </div>
        {today.length === 0 ? (
          <EmptyState
            title="No ideas yet today"
            description="Tap record when a thought appears. The interview will preserve the why."
            action={
              <Link href="/record">
                <Button>Record an idea</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {today.map((idea) => (
              <IdeaListItem key={idea.id} idea={idea} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Recent Ideas</h2>
        {recent.length === 0 ? (
          <EmptyState title="Your library is empty" description="Finished ideas will live here forever — offline." />
        ) : (
          <div className="space-y-3">
            {recent.slice(0, 8).map((idea) => (
              <IdeaListItem key={idea.id} idea={idea} />
            ))}
          </div>
        )}
      </section>

      <FloatingRecordButton />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-1">
        <CardTitle className="text-xs font-medium uppercase tracking-wide text-zinc-400">{label}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}
