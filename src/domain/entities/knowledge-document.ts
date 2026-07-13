import type { AttachmentId, ConversationId, IdeaId } from "@/domain/types/ids";

/** Priority for execution planning. */
export type KnowledgePriority = "low" | "medium" | "high";

/**
 * Structured knowledge document — Phase 7 primary output.
 * Designed to remain understandable months or years later.
 */
export interface KnowledgeDocument {
  // Identity
  title: string;
  oneLineSummary: string;
  category: string | null;
  tags: string[];

  // Problem
  problemStatement: string;
  whyItMatters: string;
  currentSolutions: string;
  limitationsOfExistingSolutions: string;

  // Users
  targetAudience: string;
  userPersonas: string[];
  primaryBeneficiaries: string[];

  // Solution
  proposedSolution: string;
  uniqueValueProposition: string;
  coreWorkflow: string;
  benefits: string[];

  // Technical
  suggestedArchitecture: string;
  technicalChallenges: string[];
  dependencies: string[];
  risks: string[];
  scalabilityConsiderations: string;

  // Product
  mvpScope: string;
  futureRoadmap: string[];
  competitiveAdvantages: string[];
  successMetrics: string[];

  // Execution
  nextActions: string[];
  milestones: string[];
  estimatedEffort: string;
  priority: KnowledgePriority;

  // AI analysis (embedded in document for self-contained export)
  confidenceScore: number;
  completenessScore: number;
  missingInformation: string[];
  followUpRecommendations: string[];
  openQuestions: string[];

  // Metadata
  sourceRecordingId: AttachmentId | null;
  conversationId: ConversationId | null;
  versionNumber: number;
  promptVersion: string;
}

export type KnowledgeVersionChangeType =
  "ai_generate" | "manual_edit" | "section_regenerate" | "quality_review" | "restore";

/** Immutable snapshot for diff-ready version history. */
export interface KnowledgeVersion {
  id: string;
  ideaId: IdeaId;
  analysisId: string;
  versionNumber: number;
  changeType: KnowledgeVersionChangeType;
  label: string;
  document: KnowledgeDocument;
  createdAt: string;
}

/** @deprecated Use KnowledgeDocument — kept for gradual migration references. */
export type IdeaDocumentDraft = KnowledgeDocument;
