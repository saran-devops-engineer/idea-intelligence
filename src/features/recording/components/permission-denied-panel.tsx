"use client";

import { Mic, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { Typography } from "@/components/ui/typography";
import type { PermissionState } from "@/domain/ports/recording";

const MESSAGES: Record<
  Exclude<PermissionState, "granted" | "unknown">,
  { title: string; body: string }
> = {
  denied: {
    title: "Microphone access needed",
    body: "Allow microphone access when prompted to capture voice ideas.",
  },
  blocked: {
    title: "Microphone blocked",
    body: "Enable microphone access in your browser site settings, then reload and retry.",
  },
  unavailable: {
    title: "No microphone found",
    body: "Connect a microphone or use a device with audio input.",
  },
  unsupported: {
    title: "Recording not supported",
    body: "Try the latest Chrome, Edge, or Safari on a device that supports voice recording.",
  },
};

export function PermissionDeniedPanel({
  state,
  onRetry,
}: {
  state: PermissionState;
  onRetry: () => void;
}) {
  if (state === "granted" || state === "unknown") return null;
  const copy = MESSAGES[state];

  return (
    <ErrorState
      title={copy.title}
      description={copy.body}
      action={
        <div className="flex flex-col gap-2">
          <Button onClick={onRetry}>
            <Mic className="h-4 w-4" />
            Retry permission
          </Button>
          <Typography variant="caption" className="flex items-center justify-center gap-1">
            <Settings className="h-3 w-3" />
            Check browser site permissions
          </Typography>
        </div>
      }
    />
  );
}
