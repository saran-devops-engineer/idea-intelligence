"use client";

import { Play, Pause, Square } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Typography } from "@/components/ui/typography";
import { formatDuration } from "@/features/recording/utils";

export function PlaybackControls({
  playing,
  currentMs,
  durationMs,
  onPlay,
  onPause,
  onStop,
}: {
  playing: boolean;
  currentMs: number;
  durationMs: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <Typography variant="caption">Playback</Typography>
      <p className="font-mono text-lg tabular-nums">
        {formatDuration(currentMs)} / {formatDuration(durationMs)}
      </p>
      <div className="flex items-center gap-3">
        {playing ? (
          <IconButton aria-label="Pause playback" onClick={onPause}>
            <Pause className="h-5 w-5" />
          </IconButton>
        ) : (
          <IconButton aria-label="Play recording" onClick={onPlay}>
            <Play className="h-5 w-5" />
          </IconButton>
        )}
        <IconButton aria-label="Stop playback" onClick={onStop}>
          <Square className="h-5 w-5" />
        </IconButton>
      </div>
    </div>
  );
}
