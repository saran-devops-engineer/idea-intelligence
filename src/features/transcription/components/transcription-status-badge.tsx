"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TranscriptionUiStatus } from "@/application/speech/transcription-service";
import { useTranscriptionStatus } from "@/features/transcription/hooks/use-transcription-status";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { useMemo } from "react";

const LABELS: Record<Exclude<TranscriptionUiStatus, "none">, string> = {
  pending: "Transcription pending",
  processing: "Transcribing…",
  completed: "Transcript ready",
  failed: "Transcription failed",
  retry: "Retry available",
};

const VARIANTS: Record<
  Exclude<TranscriptionUiStatus, "none">,
  "default" | "primary" | "warning"
> = {
  pending: "default",
  processing: "primary",
  completed: "primary",
  failed: "warning",
  retry: "warning",
};

interface TranscriptionStatusBadgeProps {
  ideaId: string;
  showRetry?: boolean;
}

export function TranscriptionStatusBadge({
  ideaId,
  showRetry = false,
}: TranscriptionStatusBadgeProps) {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const { status, refresh } = useTranscriptionStatus(ideaId);

  if (status.status === "none") return null;

  const label = LABELS[status.status];
  const variant = VARIANTS[status.status];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant={variant} aria-live="polite">
        {label}
      </Badge>
      {showRetry && status.canRetry && status.jobId ? (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            void services.transcription.retryJob(status.jobId!).then(() => refresh());
          }}
        >
          Retry transcription
        </Button>
      ) : null}
      {status.message ? (
        <span className="text-xs text-[var(--muted)]">{status.message}</span>
      ) : null}
    </div>
  );
}
