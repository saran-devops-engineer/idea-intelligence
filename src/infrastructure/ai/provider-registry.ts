import { AppError } from "@/domain/errors/app-error";
import type {
  ChatMessage,
  ChatOptions,
  LlmProvider,
  SpeechProvider,
  TranscribeOptions,
} from "@/domain/ports/ai-providers";

/**
 * Skeleton providers — throw until Phase 5/6 wire real adapters.
 * Keeps ports compilable and dependency-injectable now.
 */
export class UnimplementedLlmProvider implements LlmProvider {
  constructor(readonly id: string) {}

  chat(..._args: [ChatMessage[], ChatOptions?]): Promise<string> {
    void _args;
    return Promise.reject(
      new AppError("ai", `LLM provider "${this.id}" is not implemented yet (Phase 6+).`),
    );
  }
}

export class UnimplementedSpeechProvider implements SpeechProvider {
  constructor(readonly id: string) {}

  transcribe(..._args: [Blob, TranscribeOptions?]): Promise<string> {
    void _args;
    return Promise.reject(
      new AppError("ai", `Speech provider "${this.id}" is not implemented yet (Phase 5+).`),
    );
  }
}

export class ProviderRegistry {
  private readonly llms = new Map<string, LlmProvider>();
  private readonly speech = new Map<string, SpeechProvider>();

  constructor() {
    for (const id of ["openai", "anthropic", "gemini", "ollama", "mock"] as const) {
      this.llms.set(id, new UnimplementedLlmProvider(id));
    }
    for (const id of ["browser", "openai-whisper", "local-whisper", "mock"] as const) {
      this.speech.set(id, new UnimplementedSpeechProvider(id));
    }
  }

  registerLlm(provider: LlmProvider): void {
    this.llms.set(provider.id, provider);
  }

  registerSpeech(provider: SpeechProvider): void {
    this.speech.set(provider.id, provider);
  }

  getLlm(id: string): LlmProvider {
    const provider = this.llms.get(id);
    if (!provider) {
      throw new AppError("not_found", `Unknown LLM provider: ${id}`);
    }
    return provider;
  }

  getSpeech(id: string): SpeechProvider {
    const provider = this.speech.get(id);
    if (!provider) {
      throw new AppError("not_found", `Unknown speech provider: ${id}`);
    }
    return provider;
  }
}

export const providerRegistry = new ProviderRegistry();
