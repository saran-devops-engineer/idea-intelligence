"use client";

import Link from "next/link";
import { Mic, ArrowRight, Star, MessageSquare, BookOpen } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Fab } from "@/components/ui/fab";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { Typography } from "@/components/ui/typography";
import { LoadingIndicator } from "@/components/ui/feedback";
import { APP_ROUTES } from "@/constants/navigation";
import { getGreeting, useShellData } from "@/hooks/use-shell-data";
import { TranscriptionStatusBadge } from "@/features/transcription/components/transcription-status-badge";
import { useTranscriptionQueueProcessor } from "@/features/transcription/hooks/use-transcription-status";
import type { IdeaCardView } from "@/domain/read-models/idea-views";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex-1">
      <CardContent className="py-4">
        <Typography variant="caption">{label}</Typography>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

function IdeaRow({ idea }: { idea: IdeaCardView }) {
  const showInterview =
    idea.status === "interviewing" || idea.status === "transcribing" || idea.status === "recording";

  const showKnowledge = idea.status === "complete" || idea.status === "generating";

  return (
    <Card className="transition-transform active:scale-[0.99]">
      <CardContent className="flex items-start justify-between gap-3 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Typography variant="subtitle" className="truncate">
              {idea.title}
            </Typography>
            {idea.favorite ? (
              <Star
                className="h-3.5 w-3.5 shrink-0 fill-[var(--primary)] text-[var(--primary)]"
                aria-label="Favorite"
              />
            ) : null}
          </div>
          <Typography variant="body" className="mt-1 line-clamp-2 text-[var(--muted)]">
            {idea.summary}
          </Typography>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant="primary">{idea.tag}</Badge>
            <Typography variant="caption">{idea.updatedAtLabel}</Typography>
            {idea.status === "transcribing" || idea.status === "recording" ? (
              <TranscriptionStatusBadge ideaId={idea.id} showRetry />
            ) : null}
          </div>
          {showInterview ? (
            <Link
              href={APP_ROUTES.interview(idea.id)}
              className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--primary)]"
            >
              <MessageSquare className="h-4 w-4" />
              {idea.status === "interviewing" ? "Continue interview" : "Start interview"}
            </Link>
          ) : null}
          {showKnowledge ? (
            <Link
              href={APP_ROUTES.knowledge(idea.id)}
              className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--primary)]"
            >
              <BookOpen className="h-4 w-4" />
              {idea.status === "generating" ? "View generation" : "View knowledge"}
            </Link>
          ) : null}
        </div>
        <div className="rounded-2xl bg-[var(--secondary)] px-3 py-2 text-center">
          <p className="text-lg font-semibold text-[var(--primary)]">{idea.score.toFixed(1)}</p>
          <Typography variant="caption">score</Typography>
        </div>
      </CardContent>
    </Card>
  );
}

export function HomeShell() {
  const { loading, error, recent, favorites, stats, suggestedActions } = useShellData();
  useTranscriptionQueueProcessor();

  if (loading) {
    return (
      <>
        <AppHeader title="Home" showThemeToggle />
        <LoadingIndicator label="Loading ideas" />
      </>
    );
  }

  if (error) {
    return (
      <>
        <AppHeader title="Home" showThemeToggle />
        <Typography variant="body" className="text-[var(--error)]">
          {error}
        </Typography>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Home" showThemeToggle />
      <main className="space-y-6">
        <header>
          <Typography variant="label">Idea Intelligence</Typography>
          <Typography variant="display" className="mt-2 text-3xl">
            {getGreeting()}
          </Typography>
          <Typography variant="body" className="mt-2 text-[var(--muted)]">
            Capture understanding, not just audio.
          </Typography>
        </header>

        <Link href={APP_ROUTES.record} className="block">
          <Button size="lg" className="h-14 w-full text-base">
            <Mic className="h-5 w-5" />
            Quick Record
          </Button>
        </Link>

        <div className="flex gap-3">
          <StatCard label="Ideas" value={String(stats.total)} />
          <StatCard label="Today" value={String(stats.today)} />
          <StatCard label="Avg" value={stats.avgScore.toFixed(1)} />
        </div>

        {favorites.length > 0 ? (
          <Section title="Favorites">
            <div className="space-y-3">
              {favorites.map((idea) => (
                <IdeaRow key={idea.id} idea={idea} />
              ))}
            </div>
          </Section>
        ) : null}

        <Section
          title="Recent Ideas"
          action={
            <Link href={APP_ROUTES.library} className="text-sm text-[var(--primary)]">
              See all
            </Link>
          }
        >
          <div className="space-y-3">
            {recent.map((idea) => (
              <IdeaRow key={idea.id} idea={idea} />
            ))}
          </div>
        </Section>

        <Section title="Suggested">
          <div className="space-y-2">
            {suggestedActions.map((action) => (
              <button
                key={action}
                type="button"
                className="flex w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left text-sm transition-colors hover:bg-[var(--secondary)]"
              >
                {action}
                <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
              </button>
            ))}
          </div>
        </Section>
      </main>
      <Fab href={APP_ROUTES.record} icon={Mic} label="Quick record" />
    </>
  );
}
