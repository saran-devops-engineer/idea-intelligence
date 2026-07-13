import type { RecordingSessionStatus } from "@/domain/entities/recording";
import { AppError } from "@/domain/errors/app-error";

const TRANSITIONS: Record<RecordingSessionStatus, RecordingSessionStatus[]> = {
  idle: ["requesting_permission", "ready", "error"],
  requesting_permission: ["ready", "error", "idle"],
  ready: ["recording", "error", "idle", "cancelled"],
  recording: ["paused", "stopped", "error", "cancelled"],
  paused: ["recording", "stopped", "error", "cancelled"],
  stopped: ["playback", "recording", "cancelled", "saving", "ready", "error"],
  saving: ["saved", "error", "stopped"],
  saved: ["idle", "ready"],
  cancelled: ["idle", "ready"],
  playback: ["playback_paused", "playback_finished", "stopped", "error"],
  playback_paused: ["playback", "stopped", "error"],
  playback_finished: ["playback", "stopped", "ready", "error"],
  error: ["idle", "ready", "cancelled"],
};

export function canTransition(from: RecordingSessionStatus, to: RecordingSessionStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: RecordingSessionStatus, to: RecordingSessionStatus): void {
  if (!canTransition(from, to)) {
    throw new AppError("recording", `Invalid recording transition: ${from} → ${to}`);
  }
}

export function transition(
  from: RecordingSessionStatus,
  to: RecordingSessionStatus,
): RecordingSessionStatus {
  assertTransition(from, to);
  return to;
}
