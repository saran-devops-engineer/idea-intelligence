import type { AttachmentId, IdeaId } from "@/domain/types/ids";

export type AttachmentKind = "audio" | "image" | "file";

export interface AttachmentMeta {
  id: AttachmentId;
  ideaId: IdeaId;
  kind: AttachmentKind;
  mimeType: string;
  byteLength: number;
  createdAt: string;
}

/** Blob stored separately from metadata for quota control. */
export interface AttachmentBlob {
  id: AttachmentId;
  blob: Blob;
}
