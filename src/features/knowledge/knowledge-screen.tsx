"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, Pencil, RefreshCw, Save, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import { ErrorState, LoadingIndicator } from "@/components/ui/feedback";
import { APP_ROUTES } from "@/constants/navigation";
import { KnowledgeSection } from "@/features/knowledge/components/knowledge-section";
import { KNOWLEDGE_SECTIONS } from "@/features/knowledge/knowledge-sections";
import { useKnowledgeDocument } from "@/features/knowledge/hooks/use-knowledge-document";

interface KnowledgeScreenProps {
  ideaId: string;
}

export function KnowledgeScreen({ ideaId }: KnowledgeScreenProps) {
  const {
    loading,
    generating,
    saving,
    error,
    idea,
    document,
    versions,
    mode,
    canGenerate,
    needsGeneration,
    generate,
    saveEdits,
    setMode,
    updateField,
    refresh,
  } = useKnowledgeDocument(ideaId);

  if (loading) {
    return (
      <>
        <AppHeader />
        <LoadingIndicator label="Loading knowledge document" />
      </>
    );
  }

  if (!idea) {
    return (
      <>
        <AppHeader />
        <ErrorState
          title="Idea not found"
          description="This idea may have been deleted."
          action={
            <Link href={APP_ROUTES.home}>
              <Button>Back home</Button>
            </Link>
          }
        />
      </>
    );
  }

  const latestVersion = versions[0]?.versionNumber ?? document?.versionNumber ?? 0;

  return (
    <>
      <AppHeader />
      <main className="space-y-4 pb-28">
        <div className="flex items-center gap-2">
          <Link href={APP_ROUTES.home} className="text-[var(--primary)]">
            <ArrowLeft className="h-5 w-5" aria-label="Back" />
          </Link>
          <div className="min-w-0 flex-1">
            <Typography variant="label" className="text-[var(--muted)]">
              Knowledge document
            </Typography>
            <Typography variant="display" className="truncate text-2xl">
              {document?.title ?? idea.title}
            </Typography>
          </div>
        </div>

        {document ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">v{latestVersion}</Badge>
            {document.category ? <Badge variant="secondary">{document.category}</Badge> : null}
            {document.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
            <Typography variant="caption" className="text-[var(--muted)]">
              Confidence {document.confidenceScore.toFixed(1)} · Completeness{" "}
              {document.completenessScore.toFixed(1)}
            </Typography>
          </div>
        ) : null}

        {generating ? (
          <Card>
            <CardContent className="space-y-3 py-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 animate-pulse text-[var(--primary)]" />
                <Typography variant="subtitle">Compiling knowledge…</Typography>
              </div>
              <Typography variant="body" className="text-[var(--muted)]">
                Reconstructing your thinking from the interview — not just summarizing.
              </Typography>
              <Progress value={66} className="h-2" aria-label="Generation progress" />
            </CardContent>
          </Card>
        ) : null}

        {error ? (
          <ErrorState
            description={error}
            action={
              <Button variant="secondary" onClick={() => void refresh()}>
                Retry
              </Button>
            }
          />
        ) : null}

        {!document && !generating ? (
          <Card>
            <CardContent className="space-y-4 py-6 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-[var(--primary)]" aria-hidden />
              <Typography variant="subtitle">
                {needsGeneration ? "Ready to generate" : "Knowledge not available"}
              </Typography>
              <Typography variant="body" className="text-[var(--muted)]">
                {needsGeneration
                  ? "Your interview is complete. Generate a structured knowledge document that preserves context, reasoning, and next actions."
                  : "Complete the interview and transcription before generating knowledge."}
              </Typography>
              {canGenerate ? (
                <Button className="w-full" size="lg" onClick={() => void generate(false)}>
                  <Sparkles className="h-4 w-4" />
                  Generate knowledge
                </Button>
              ) : (
                <Link href={APP_ROUTES.interview(ideaId)}>
                  <Button className="w-full" variant="secondary">
                    Go to interview
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : null}

        {document && !generating ? (
          <>
            <nav
              className="sticky top-0 z-10 -mx-1 flex gap-2 overflow-x-auto pb-2"
              aria-label="Section navigation"
            >
              {KNOWLEDGE_SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#section-${section.id}`}
                  className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:outline-none"
                >
                  {section.title}
                </a>
              ))}
            </nav>

            <article className="prose-knowledge space-y-4">
              <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5">
                <Typography
                  variant="body"
                  className="text-lg leading-relaxed text-[var(--foreground)]"
                >
                  {document.oneLineSummary}
                </Typography>
              </header>

              {KNOWLEDGE_SECTIONS.map((section, index) => (
                <KnowledgeSection
                  key={section.id}
                  section={section}
                  document={document}
                  mode={mode}
                  defaultOpen={index < 3}
                  onFieldChange={updateField}
                />
              ))}
            </article>

            <Card className="border-dashed">
              <CardContent className="py-4">
                <Typography variant="caption" className="text-[var(--muted)]">
                  Export (coming soon)
                </Typography>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" disabled>
                    Markdown
                  </Button>
                  <Button variant="secondary" size="sm" disabled>
                    PDF
                  </Button>
                  <Button variant="secondary" size="sm" disabled>
                    Share
                  </Button>
                  <Button variant="secondary" size="sm" disabled>
                    Print
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </main>

      {document && !generating ? (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-[var(--border)] bg-[var(--background)] px-4 py-3">
          <div className="mx-auto flex max-w-lg gap-2">
            {mode === "read" ? (
              <>
                <Button className="flex-1" variant="secondary" onClick={() => setMode("edit")}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  className="flex-1"
                  variant="secondary"
                  onClick={() => void generate(true)}
                  disabled={!canGenerate}
                >
                  <RefreshCw className="h-4 w-4" />
                  Regenerate
                </Button>
              </>
            ) : (
              <>
                <Button className="flex-1" variant="secondary" onClick={() => setMode("read")}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={() => void saveEdits()} disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving…" : "Save"}
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
