import { nanoid } from "nanoid";
import type { AiInteractionLog } from "@/domain/entities/ai-interaction";
import type { AiInteractionTelemetry } from "@/domain/ports/ai-orchestrator";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { IdeaId } from "@/domain/types/ids";
import { aiInteractionLogSchema } from "@/domain/schemas";
import { estimateCostUsd } from "@/infrastructure/ai/pricing";
import { nowIso, parseEntity } from "@/application/services/storage-utils";

export class TokenCostTracker {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async record(input: {
    ideaId?: IdeaId | null;
    sessionId?: string | null;
    task: AiInteractionLog["task"];
    telemetry: AiInteractionTelemetry;
    success: boolean;
    errorCode?: string | null;
  }): Promise<AiInteractionLog> {
    const log = parseEntity(
      aiInteractionLogSchema,
      {
        id: nanoid(),
        ideaId: input.ideaId ?? null,
        sessionId: input.sessionId ?? null,
        task: input.task,
        providerId: input.telemetry.providerId,
        model: input.telemetry.model,
        inputTokens: input.telemetry.inputTokens,
        outputTokens: input.telemetry.outputTokens,
        estimatedCostUsd: input.telemetry.estimatedCostUsd,
        latencyMs: input.telemetry.latencyMs,
        retries: input.telemetry.retries,
        success: input.success,
        errorCode: input.errorCode ?? null,
        createdAt: nowIso(),
      },
      "AiInteractionLog",
    );

    await this.storage.aiLogs.append(log);
    this.logger.info("ai.telemetry", {
      task: log.task,
      providerId: log.providerId,
      inputTokens: log.inputTokens,
      outputTokens: log.outputTokens,
      costUsd: log.estimatedCostUsd,
    });
    return log;
  }

  buildTelemetry(
    partial: Omit<AiInteractionTelemetry, "estimatedCostUsd">,
  ): AiInteractionTelemetry {
    return {
      ...partial,
      estimatedCostUsd: estimateCostUsd(
        partial.providerId,
        partial.model,
        partial.inputTokens,
        partial.outputTokens,
      ),
    };
  }
}
