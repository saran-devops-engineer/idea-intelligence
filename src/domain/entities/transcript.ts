import type { AttachmentId, IdeaId, TranscriptId } from "@/domain/types/ids";
import type { SpeechProviderId } from "@/domain/types/ids";

/** Lifecycle of a transcript document. */
export type TranscriptStatus =
  "draft" | "pending" | "processing" | "completed" | "failed" | "final";

export type TranscriptionSource =
  "whisper" | "browser" | "mock" | "manual" | "gemini" | "local-whisper";

export interface Transcript {
  id: TranscriptId;
  ideaId: IdeaId;
  /** Linked audio recording (attachment id). */
  attachmentId: AttachmentId | null;
  /** Raw STT output before normalization. */
  rawText: string;
  /** Normalized transcript for display and downstream AI. */
  text: string;
  /** Manual edits — Phase 5 stores structure only; UI in later phase. */
  editedText: string | null;
  language: string | null;
  confidenceScore: number | null;
  wordCount: number;
  durationMs: number | null;
  source: TranscriptionSource;
  status: TranscriptStatus;
  versionNumber: number;
  errorDetails: string | null;
  /** Reserved for future STT metadata (timestamps, segments, etc.). */
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export type TranscriptionJobStatus =
  "pending" | "processing" | "completed" | "failed" | "retry" | "cancelled";

export interface TranscriptionJob {
  id: string;
  ideaId: IdeaId;
  attachmentId: AttachmentId;
  providerId: SpeechProviderId;
  language: string | null;
  status: TranscriptionJobStatus;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  transcriptId: TranscriptId | null;
  createdAt: string;
  updatedAt: string;
}

export type TranscriptVersionChangeType = "stt" | "normalize" | "edit" | "retranscribe";

/** Immutable snapshot for transcript edit / re-transcribe history. */
export interface TranscriptVersion {
  id: string;
  transcriptId: TranscriptId;
  ideaId: IdeaId;
  versionNumber: number;
  rawText: string;
  text: string;
  editedText: string | null;
  changeType: TranscriptVersionChangeType;
  createdAt: string;
}
