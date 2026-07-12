import type { AttachmentId, IdeaId, TranscriptId } from "@/domain/types/ids";

export interface Transcript {
  id: TranscriptId;
  ideaId: IdeaId;
  text: string;
  language: string | null;
  source: "whisper" | "browser" | "mock" | "manual";
  attachmentId: AttachmentId | null;
  createdAt: string;
  updatedAt: string;
}
