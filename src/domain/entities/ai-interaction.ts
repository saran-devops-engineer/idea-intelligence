import type { IdeaId, LlmProviderId } from "@/domain/types/ids";

export type AiTaskType =
  | "interview_turn"
  | "json_repair"
  | "generation"
  | "quality_review"
  | "search_assist"
  | "embedding";

/** Diagnostic record for token/cost/latency tracking. */
export interface AiInteractionLog {
  id: string;
  ideaId: IdeaId | null;
  sessionId: string | null;
  task: AiTaskType;
  providerId: LlmProviderId;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  retries: number;
  success: boolean;
  errorCode: string | null;
  createdAt: string;
}
