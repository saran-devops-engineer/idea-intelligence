/** Domain entity: a captured idea in any lifecycle state. */

export type IdeaStatus = "recording" | "transcribing" | "interviewing" | "generating" | "complete" | "draft";

export type IdeaCategory =
  | "product"
  | "business"
  | "technical"
  | "personal"
  | "research"
  | "other";

export interface IdeaScores {
  novelty: number;
  difficulty: number;
  impact: number;
  revenuePotential: number;
  personalValue: number;
  marketSize: number;
  timeRequired: number;
  overall: number;
  explanations: Record<keyof Omit<IdeaScores, "explanations">, string>;
}

export interface IdeaDocument {
  title: string;
  oneLineSummary: string;
  problemStatement: string;
  currentSolutions: string;
  whyCurrentSolutionsFail: string;
  targetUsers: string;
  useCases: string[];
  proposedSolution: string;
  uniqueValue: string;
  mvp: string;
  architecture: string;
  technicalChallenges: string[];
  risks: string[];
  competitors: string[];
  estimatedBuildTime: string;
  estimatedDifficulty: string;
  futureRoadmap: string[];
  businessPotential: string;
  keywords: string[];
  tags: string[];
  actionItems: string[];
  nextStep: string;
  openQuestions: string[];
  confidenceScore: number;
  scores: IdeaScores;
}

export interface InterviewMessage {
  id: string;
  role: "assistant" | "user" | "system";
  content: string;
  createdAt: string;
}

export interface RelatedIdeaRef {
  ideaId: string;
  title: string;
  similarity: number;
  reason: string;
}

export interface Idea {
  id: string;
  status: IdeaStatus;
  category: IdeaCategory;
  isFavorite: boolean;
  transcript: string;
  audioBlobKey?: string;
  interview: InterviewMessage[];
  document: Partial<IdeaDocument>;
  embedding?: number[];
  relatedIdeas: RelatedIdeaRef[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface IdeaDraftSummary {
  id: string;
  title: string;
  status: IdeaStatus;
  updatedAt: string;
  oneLineSummary?: string;
}

export function createEmptyDocument(): Partial<IdeaDocument> {
  return {
    title: "",
    oneLineSummary: "",
    problemStatement: "",
    useCases: [],
    technicalChallenges: [],
    risks: [],
    competitors: [],
    futureRoadmap: [],
    keywords: [],
    tags: [],
    actionItems: [],
    openQuestions: [],
    confidenceScore: 0,
  };
}

export function getIdeaDisplayTitle(idea: Idea): string {
  if (idea.document.title?.trim()) return idea.document.title;
  if (idea.transcript.trim()) {
    const snippet = idea.transcript.trim().slice(0, 48);
    return snippet.length < idea.transcript.trim().length ? `${snippet}…` : snippet;
  }
  return "Untitled idea";
}
