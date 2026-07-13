import type { AiOrchestratorRequest } from "@/domain/ports/ai-orchestrator";
import type { LlmProviderId } from "@/domain/types/ids";
import { AppError, toAppError } from "@/domain/errors/app-error";
import { isRetryableError } from "@/infrastructure/speech/speech-error-mapper";

const MAX_RETRIES = 2;

export class RetryFallbackManager {
  async executeWithRetry<T>(
    request: AiOrchestratorRequest,
    run: (providerId: LlmProviderId) => Promise<T>,
  ): Promise<{ result: T; retries: number; providerId: LlmProviderId }> {
    const chain = this.buildProviderChain(request);
    let lastError: AppError | null = null;
    let retries = 0;

    for (const providerId of chain) {
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
        try {
          const result = await run(providerId);
          return { result, retries, providerId };
        } catch (error) {
          const appError = toAppError(error, "ai");
          lastError = appError;
          const retryable = isRetryableError(appError.code) || appError.code === "validation";
          if (!retryable || attempt >= MAX_RETRIES) break;
          retries += 1;
        }
      }
    }

    throw lastError ?? new AppError("ai", "AI request failed after retries.");
  }

  private buildProviderChain(request: AiOrchestratorRequest): LlmProviderId[] {
    const primary = request.providerId;
    const fallback = request.fallbackProviderId ?? "mock";
    if (primary === fallback) return [primary];
    return [primary, fallback];
  }
}
