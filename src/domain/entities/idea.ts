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
}

export interface IdeaDocumentDraft {
  problemStatement: string;
  currentSolutions: string;
  whyCurrentSolutionsFail: string;
  targetAudience: string;
  opportunity: string;
  proposedSolution: string;
  benefits: string[];
  uniqueValueProposition: string;
  mvp: string;
  futureRoadmap: string[];
  technicalArchitecture: string;
  challenges: string[];
  risks: string[];
  dependencies: string[];
  businessPotential: string;
  estimatedBuildTime: string;
  estimatedComplexity: string;
  keywords: string[];
  actionItems: string[];
  nextStep: string;
  openQuestions: string[];
  confidenceScore: number;
  aiQualityScore: number;
}
