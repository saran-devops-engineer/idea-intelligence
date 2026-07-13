"use client";

import { Mic, Pause, Play, Square, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import type { RecordingSessionStatus } from "@/domain/entities/recording";

export function RecordControls({
  status,
  onStart,
  onPause,
  onResume,
  onStop,
  onCancel,
  onRetry,
  onDelete,
  disabled,
}: {
  status: RecordingSessionStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onCancel: () => void;
  onRetry: () => void;
  onDelete: () => void;
  disabled?: boolean;
}) {
  const isRecording = status === "recording";
  const isPaused = status === "paused";
  const isReview =
    status === "stopped" ||
    status === "playback" ||
    status === "playback_paused" ||
    status === "playback_finished";
  const isReady = status === "ready" || status === "idle";

  if (isReady) {
    return (
      <Button
        size="lg"
        className="h-16 w-full max-w-xs text-base"
        onClick={onStart}
        disabled={disabled}
        aria-label="Start recording"
      >
        <Mic className="h-6 w-6" />
        Tap to Record
      </Button>
    );
  }

  if (isRecording || isPaused) {
    return (
      <div className="flex w-full max-w-sm flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          {isRecording ? (
            <IconButton aria-label="Pause recording" onClick={onPause} disabled={disabled}>
              <Pause className="h-6 w-6" />
            </IconButton>
          ) : (
            <IconButton aria-label="Resume recording" onClick={onResume} disabled={disabled}>
              <Play className="h-6 w-6" />
            </IconButton>
          )}
          <Button
            size="lg"
            className="h-14 min-w-36"
            onClick={onStop}
            disabled={disabled}
            aria-label="Stop recording"
          >
            <Square className="h-5 w-5 fill-current" />
            Stop
          </Button>
        </div>
        <Button variant="ghost" onClick={onCancel} disabled={disabled}>
          Cancel
        </Button>
      </div>
    );
  }

  if (isReview) {
    return (
      <div className="flex w-full max-w-sm flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={onRetry} disabled={disabled}>
          <RotateCcw className="h-4 w-4" />
          Retry
        </Button>
        <Button variant="destructive" onClick={onDelete} disabled={disabled}>
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </div>
    );
  }

  return null;
}
