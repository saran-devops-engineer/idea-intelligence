import type { IdeaId, IdeaStatus } from "@/domain/types/ids";

/**
 * Denormalized view for list UIs (shell screens, home cards).
 * Joins Idea metadata with analysis scores and primary tag label.
 */
export interface IdeaCardView {
  id: IdeaId;
  title: string;
  summary: string;
  status: IdeaStatus;
  score: number;
  tag: string;
  tagIds: string[];
  categoryName: string | null;
  updatedAt: string;
  updatedAtLabel: string;
  favorite: boolean;
  pinned: boolean;
  archived: boolean;
}

export interface IdeaDetailView extends IdeaCardView {
  transcript: string | null;
  rawTranscript: string | null;
  confidenceScore: number | null;
  aiScore: number | null;
  lastViewedAt: string | null;
}

export interface ShellStatsView {
  total: number;
  today: number;
  avgScore: number;
  favorites: number;
}
