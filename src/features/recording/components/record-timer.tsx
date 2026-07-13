"use client";

import { Typography } from "@/components/ui/typography";
import { formatDuration } from "@/features/recording/utils";

export function RecordTimer({ ms, label = "Recording time" }: { ms: number; label?: string }) {
  return (
    <div className="text-center" aria-live="polite" aria-atomic>
      <Typography variant="caption">{label}</Typography>
      <p className="mt-1 font-mono text-4xl font-semibold tracking-tight tabular-nums">
        {formatDuration(ms)}
      </p>
    </div>
  );
}
