import type { z } from "zod";
import type { ChatMessage } from "@/domain/ports/ai-providers-llm";
import type { AiTaskType } from "@/domain/entities/ai-interaction";
import type { IdeaId, LlmProviderId } from "@/domain/types/ids";

export interface AiInteractionTelemetry {
  providerId: LlmProviderId;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  retries: number;
}

export interface AiOrchestratorRequest<TSchema extends z.ZodType = z.ZodType> {
  task: AiTaskType;
  providerId: LlmProviderId;
  messages: ChatMessage[];
  schema?: TSchema;
  temperature?: number;
  ideaId?: IdeaId;
  sessionId?: string;
  fallbackProviderId?: LlmProviderId;
}

export interface AiOrchestratorResult<T> {
  data: T;
  raw: string;
  telemetry: AiInteractionTelemetry;
}

/** Central AI platform port — UI and features must use this, never providers directly. */
export interface AiOrchestrator {
  execute<T>(request: AiOrchestratorRequest<z.ZodType<T>>): Promise<AiOrchestratorResult<T>>;
}
