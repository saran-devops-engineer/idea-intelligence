import { AppError } from "@/domain/errors/app-error";
import type {
  ChatMessage,
  ChatOptions,
  LlmChatResult,
  LlmProvider,
} from "@/domain/ports/ai-providers-llm";

/** Placeholder for providers wired in later phases with full API adapters. */
export class StubLlmProvider implements LlmProvider {
  constructor(
    readonly id: string,
    readonly defaultModel: string,
  ) {}

  chat(..._args: [ChatMessage[], ChatOptions?]): Promise<LlmChatResult> {
    void _args;
    return Promise.reject(
      new AppError("provider_unavailable", `LLM provider "${this.id}" is not configured yet.`),
    );
  }
}
