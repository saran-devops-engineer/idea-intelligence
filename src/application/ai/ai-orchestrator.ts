import type { z } from "zod";
import type { AiOrchestrator } from "@/domain/ports/ai-orchestrator";
import type { AiOrchestratorRequest, AiOrchestratorResult } from "@/domain/ports/ai-orchestrator";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { ChatMessage } from "@/domain/ports/ai-providers-llm";
import type { LlmProviderId } from "@/domain/types/ids";
import { AppError, toAppError } from "@/domain/errors/app-error";
import { parseJsonPayload } from "@/application/ai/response-validator";
import { RetryFallbackManager } from "@/application/ai/retry-fallback-manager";
import { TokenCostTracker } from "@/application/ai/token-cost-tracker";
import { promptManager } from "@/infrastructure/ai/prompts/prompt-manager";
import { requiresServerLlmProxy } from "@/infrastructure/ai/server-llm-registry";
import { interviewViaApi } from "@/infrastructure/ai/client-interview-client";

export class AiOrchestratorService implements AiOrchestrator {
  private readonly retryManager = new RetryFallbackManager();
  private readonly tokenTracker: TokenCostTracker;

  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
    private readonly providers: ProviderRegistry,
  ) {
    this.tokenTracker = new TokenCostTracker(storage, logger);
  }

  async execute<T>(request: AiOrchestratorRequest<z.ZodType<T>>): Promise<AiOrchestratorResult<T>> {
    if (!request.schema) {
      throw new AppError("validation", "AI orchestrator requires a response schema.");
    }

    const { result, retries, providerId } = await this.retryManager.executeWithRetry(
      request,
      async (activeProviderId) => this.runProvider(activeProviderId, request),
    );

    const telemetry = this.tokenTracker.buildTelemetry({
      providerId,
      model: result.model,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      latencyMs: result.latencyMs,
      retries,
    });

    try {
      const data = parseJsonPayload(result.content, request.schema);
      await this.tokenTracker.record({
        ideaId: request.ideaId ?? null,
        sessionId: request.sessionId ?? null,
        task: request.task,
        telemetry,
        success: true,
      });
      return { data, raw: result.content, telemetry };
    } catch (error) {
      const repaired = await this.tryRepair(request, result.content, retries, providerId);
      if (repaired) return repaired;

      const appError = toAppError(error, "ai");
      await this.tokenTracker.record({
        ideaId: request.ideaId ?? null,
        sessionId: request.sessionId ?? null,
        task: request.task,
        telemetry,
        success: false,
        errorCode: appError.code,
      });
      throw appError;
    }
  }

  private async runProvider(
    providerId: LlmProviderId,
    request: AiOrchestratorRequest,
  ): Promise<{
    content: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
  }> {
    const useLocalProvider =
      providerId === "mock" || !requiresServerLlmProxy(providerId) || typeof window === "undefined";

    if (useLocalProvider) {
      const provider = this.providers.getLlm(providerId);
      return provider.chat(request.messages, {
        temperature: request.temperature ?? 0.4,
        json: true,
      });
    }

    const transcript = extractTranscript(request.messages);
    const interview = extractInterviewHistory(request.messages);
    const depth = extractDepth(request.messages) ?? "standard";

    const apiResult = await interviewViaApi({
      transcript,
      interview,
      depth,
      provider: providerId,
      ideaId: request.ideaId,
      sessionId: request.sessionId,
    });

    return {
      content: JSON.stringify({
        done: apiResult.done,
        question: apiResult.question,
        progress: apiResult.progress,
        rationale: apiResult.rationale,
        missingSlots: apiResult.missingSlots,
      }),
      model: apiResult.telemetry?.model ?? providerId,
      inputTokens: apiResult.telemetry?.inputTokens ?? 0,
      outputTokens: apiResult.telemetry?.outputTokens ?? 0,
      latencyMs: apiResult.telemetry?.latencyMs ?? 0,
    };
  }

  private async tryRepair<T>(
    request: AiOrchestratorRequest<z.ZodType<T>>,
    raw: string,
    retries: number,
    providerId: LlmProviderId,
  ): Promise<AiOrchestratorResult<T> | null> {
    if (!request.schema) return null;
    try {
      const repairMessages: ChatMessage[] = [
        { role: "system", content: promptManager.getSystemPrompt("json_repair") },
        {
          role: "user",
          content: `Fix this JSON:\n${raw}`,
        },
      ];
      const provider = this.providers.getLlm(providerId === "mock" ? "mock" : "mock");
      const repaired = await provider.chat(repairMessages, { json: true, temperature: 0 });
      const data = parseJsonPayload(repaired.content, request.schema);
      const telemetry = this.tokenTracker.buildTelemetry({
        providerId: "mock",
        model: repaired.model,
        inputTokens: repaired.inputTokens,
        outputTokens: repaired.outputTokens,
        latencyMs: repaired.latencyMs,
        retries: retries + 1,
      });
      await this.tokenTracker.record({
        ideaId: request.ideaId ?? null,
        sessionId: request.sessionId ?? null,
        task: "json_repair",
        telemetry,
        success: true,
      });
      return { data, raw: repaired.content, telemetry };
    } catch {
      return null;
    }
  }
}

function extractTranscript(messages: ChatMessage[]): string {
  const context = messages.find(
    (m) => m.role === "user" && m.content.startsWith("Voice transcript:"),
  );
  if (!context) return "";
  return context.content.replace(/^Voice transcript:\s*/i, "").split("\n")[0] ?? "";
}

function extractInterviewHistory(messages: ChatMessage[]) {
  return messages
    .filter(
      (m) =>
        m.role === "assistant" ||
        (m.role === "user" &&
          !m.content.startsWith("Voice transcript:") &&
          !m.content.startsWith("Idea metadata:") &&
          !m.content.startsWith("Interview depth:")),
    )
    .map((m, index) => ({
      id: `msg-${index}`,
      role: m.role,
      content: m.content,
      createdAt: new Date().toISOString(),
    }));
}

function extractDepth(messages: ChatMessage[]): "light" | "standard" | "deep" | null {
  for (const message of messages) {
    const match = message.content.match(/Interview depth:\s*(light|standard|deep)/i);
    if (match?.[1]) return match[1].toLowerCase() as "light" | "standard" | "deep";
  }
  return null;
}
