import type { IdeaId, IdeaStatus, CategoryId } from "@/domain/types/ids";

/**
 * Core idea aggregate root (metadata only in Phase 1).
 * Document body, scores, and relations are filled in later phases.
 */
export interface Idea {
  id: IdeaId;
  status: IdeaStatus;
  title: string;
  summary: string;
  categoryId: CategoryId | null;
  isFavorite: boolean;
  isPinned: boolean;
  isArchived: boolean;
  tagIds: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  /** Last time the idea detail was opened — used for recency ranking. */
  lastViewedAt: string | null;
}

/** @deprecated Import from knowledge-document.ts */
export type { KnowledgeDocument as IdeaDocumentDraft } from "@/domain/entities/knowledge-document";
