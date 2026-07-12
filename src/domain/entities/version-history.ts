import type { IdeaId, VersionId } from "@/domain/types/ids";

/** Immutable snapshot for future undo/history (schema only in Phase 1). */
export interface VersionHistory {
  id: VersionId;
  ideaId: IdeaId;
  label: string;
  snapshotJson: string;
  createdAt: string;
}
