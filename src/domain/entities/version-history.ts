import type { IdeaId, VersionId } from "@/domain/types/ids";

export type VersionChangeType = "edit" | "ai_generate" | "import" | "restore";

/** Immutable snapshot for undo/history and future collaboration. */
export interface VersionHistory {
  id: VersionId;
  ideaId: IdeaId;
  versionNumber: number;
  changeType: VersionChangeType;
  label: string;
  snapshotJson: string;
  createdAt: string;
}
