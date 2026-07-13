import type { AttachmentId, IdeaId } from "@/domain/types/ids";
import type { AudioRecordingStatus } from "@/domain/entities/attachment";

/** UI + engine session state — distinct from persisted attachment metadata. */
export type RecordingSessionStatus =
  | "idle"
  | "requesting_permission"
  | "ready"
  | "recording"
  | "paused"
  | "stopped"
  | "saving"
  | "saved"
  | "cancelled"
  | "playback"
  | "playback_paused"
  | "playback_finished"
  | "error";

export interface RecordingSession {
  id: string;
  ideaId: IdeaId | null;
  attachmentId: AttachmentId | null;
  status: RecordingSessionStatus;
  mimeType: string | null;
  durationMs: number;
  fileName: string | null;
  sampleRate: number | null;
  blob: Blob | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RecordingLevelSample {
  timestamp: number;
  level: number;
}

export const MIN_RECORDING_MS = 1_000;
export const MAX_RECORDING_MS = 3_600_000;

export const RECORDING_STATUS_LABELS: Record<RecordingSessionStatus, string> = {
  idle: "Ready",
  requesting_permission: "Checking microphone…",
  ready: "Tap to record",
  recording: "Recording",
  paused: "Paused",
  stopped: "Review recording",
  saving: "Saving…",
  saved: "Saved",
  cancelled: "Cancelled",
  playback: "Playing",
  playback_paused: "Paused",
  playback_finished: "Finished",
  error: "Error",
};

export function isTerminalSessionStatus(status: RecordingSessionStatus): boolean {
  return status === "saved" || status === "cancelled" || status === "error";
}

export function mapSessionToAudioStatus(
  status: RecordingSessionStatus,
): AudioRecordingStatus | null {
  switch (status) {
    case "recording":
      return "recording";
    case "paused":
      return "paused";
    case "stopped":
    case "playback":
    case "playback_paused":
    case "playback_finished":
      return "stopped";
    case "saving":
      return "saving";
    case "saved":
      return "saved";
    case "cancelled":
      return "cancelled";
    case "error":
      return "error";
    default:
      return null;
  }
}
