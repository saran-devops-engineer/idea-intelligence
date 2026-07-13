import type { AnalysisId, IdeaId } from "@/domain/types/ids";
import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";

export interface IdeaScores {
  novelty: number;
  technicalComplexity: number;
  personalValue: number;
  businessPotential: number;
  impact: number;
  timeRequired: number;
  marketPotential: number;
  feasibility: number;
  explanations: Record<
    | "novelty"
    | "technicalComplexity"
    | "personalValue"
    | "businessPotential"
    | "impact"
    | "timeRequired"
    | "marketPotential"
    | "feasibility",
    string
  >;
}

/** Structured AI output snapshot for an idea. */
export interface AIAnalysis {
  id: AnalysisId;
  ideaId: IdeaId;
  document: KnowledgeDocument;
  scores: IdeaScores;
  embedding: number[] | null;
  modelProvider: string;
  promptVersion: string;
  createdAt: string;
}
