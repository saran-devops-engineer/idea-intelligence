import type { AttachmentId, IdeaId } from "@/domain/types/ids";

export type AttachmentKind = "audio" | "image" | "file";

/** Lifecycle status for audio recordings. */
export type AudioRecordingStatus =
  "recording" | "paused" | "stopped" | "saving" | "saved" | "cancelled" | "error";

export interface AttachmentMeta {
  id: AttachmentId;
  ideaId: IdeaId | null;
  kind: AttachmentKind;
  mimeType: string;
  byteLength: number;
  fileName: string;
  createdAt: string;
  updatedAt: string;
}

/** Audio-specific metadata stored alongside AttachmentMeta when kind is audio. */
export interface AudioAttachmentMeta extends AttachmentMeta {
  kind: "audio";
  durationMs: number;
  sampleRate: number | null;
  recordingStatus: AudioRecordingStatus;
  language: string | null;
  sourceDevice: string | null;
}

export function isAudioAttachment(meta: AttachmentMeta): meta is AudioAttachmentMeta {
  return meta.kind === "audio";
}

/** Blob stored separately from metadata for quota control. */
export interface AttachmentBlob {
  id: AttachmentId;
  blob: Blob;
}
