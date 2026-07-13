"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import { ErrorState, LoadingIndicator } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { APP_ROUTES } from "@/constants/navigation";
import { useInterviewSession } from "@/features/interview/hooks/use-interview-session";

interface InterviewScreenProps {
  ideaId: string;
}

export function InterviewScreen({ ideaId }: InterviewScreenProps) {
  const {
    loading,
    thinking,
    error,
    idea,
    transcript,
    conversation,
    pendingQuestion,
    progress,
    isComplete,
    start,
    submit,
    retry,
    cancel,
  } = useInterviewSession(ideaId);

  const [answer, setAnswer] = useState("");

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    await submit(answer.trim());
    setAnswer("");
  };

  if (loading) {
    return (
      <>
        <AppHeader />
        <LoadingIndicator label="Loading interview" />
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

  const needsStart = !conversation || conversation.messages.length === 0;

  return (
    <>
      <AppHeader />
      <main className="space-y-4 pb-24">
        <div className="flex items-center gap-2">
          <Link href={APP_ROUTES.home} className="text-[var(--primary)]">
            <ArrowLeft className="h-5 w-5" aria-label="Back" />
          </Link>
          <div className="min-w-0 flex-1">
            <Typography variant="subtitle" className="truncate">
              {idea.title}
            </Typography>
            <Typography variant="caption" className="text-[var(--muted)]">
              AI interview · product strategist mode
            </Typography>
          </div>
          <Badge variant={isComplete ? "success" : "primary"}>
            {isComplete ? "Complete" : "In progress"}
          </Badge>
        </div>

        {transcript?.text ? (
          <Card>
            <CardContent className="py-4">
              <Typography variant="caption" className="text-[var(--muted)]">
                From your recording
              </Typography>
              <Typography variant="body" className="mt-2 line-clamp-4 text-[var(--muted)]">
                {transcript.text}
              </Typography>
            </CardContent>
          </Card>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Typography variant="caption">Progress</Typography>
            <Typography variant="caption">{progress}%</Typography>
          </div>
          <Progress value={progress} />
        </div>

        <div className="space-y-3" aria-live="polite">
          {(conversation?.messages ?? []).map((message) => (
            <Card
              key={message.id}
              className={
                message.role === "assistant"
                  ? "border-[color-mix(in_srgb,var(--primary)_20%,transparent)]"
                  : ""
              }
            >
              <CardContent className="py-3">
                <Typography variant="caption" className="text-[var(--muted)]">
                  {message.role === "assistant" ? "Strategist" : "You"}
                </Typography>
                <Typography variant="body" className="mt-1">
                  {message.content}
                </Typography>
              </CardContent>
            </Card>
          ))}

          {thinking ? (
            <Card>
              <CardContent className="flex items-center gap-2 py-4">
                <span className="inline-flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--primary)] [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--primary)] [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--primary)]" />
                </span>
                <Typography variant="body" className="text-[var(--muted)]">
                  Thinking…
                </Typography>
              </CardContent>
            </Card>
          ) : null}

          {!thinking && pendingQuestion && !isComplete ? (
            <Card>
              <CardContent className="py-4">
                <Typography variant="caption" className="text-[var(--muted)]">
                  Next question
                </Typography>
                <Typography variant="subtitle" className="mt-1">
                  {pendingQuestion}
                </Typography>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {error ? (
          <ErrorState
            description={error}
            action={
              <Button variant="secondary" onClick={() => void retry()}>
                Retry
              </Button>
            }
          />
        ) : null}

        {isComplete ? (
          <Card>
            <CardContent className="space-y-3 py-4 text-center">
              <Typography variant="subtitle">Interview complete</Typography>
              <Typography variant="body" className="text-[var(--muted)]">
                Enough context collected. Generate your structured knowledge document next.
              </Typography>
              <Link href={APP_ROUTES.knowledge(ideaId)}>
                <Button className="w-full">Generate knowledge</Button>
              </Link>
              <Link href={APP_ROUTES.home}>
                <Button variant="ghost" className="w-full">
                  Back to home
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="fixed inset-x-0 bottom-16 z-20 border-t border-[var(--border)] bg-[var(--background)] px-4 py-3">
            {needsStart ? (
              <Button className="w-full" size="lg" onClick={() => void start()} disabled={thinking}>
                Start interview
              </Button>
            ) : (
              <div className="mx-auto flex max-w-lg gap-2">
                <Input
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer…"
                  disabled={thinking || !pendingQuestion}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleSubmit();
                  }}
                />
                <Button onClick={() => void handleSubmit()} disabled={thinking || !answer.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            )}
            <div className="mt-2 flex justify-center">
              <Button variant="ghost" size="sm" onClick={() => void cancel()}>
                Cancel interview
              </Button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
