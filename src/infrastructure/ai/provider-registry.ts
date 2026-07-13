import { AppError } from "@/domain/errors/app-error";
import type {
  ChatMessage,
  ChatOptions,
  LlmChatResult,
  LlmProvider,
  SpeechProvider,
  TranscribeOptions,
  TranscribeResult,
} from "@/domain/ports/ai-providers";
import { MockLlmProvider } from "@/infrastructure/ai/providers/mock-llm-provider";
import { MockSpeechProvider } from "@/infrastructure/speech/mock-speech-provider";
import { BrowserSpeechProvider } from "@/infrastructure/speech/browser-speech-provider";
import { StubSpeechProvider } from "@/infrastructure/speech/stub-speech-provider";

export class UnimplementedLlmProvider implements LlmProvider {
  constructor(
    readonly id: string,
    readonly defaultModel = "unconfigured",
  ) {}

  chat(..._args: [ChatMessage[], ChatOptions?]): Promise<LlmChatResult> {
    void _args;
    return Promise.reject(
      new AppError("provider_unavailable", `LLM provider "${this.id}" is not configured.`),
    );
  }
}

export class UnimplementedSpeechProvider implements SpeechProvider {
  constructor(readonly id: string) {}

  transcribe(..._args: [Blob, TranscribeOptions?]): Promise<TranscribeResult> {
    void _args;
    return Promise.reject(
      new AppError("provider_unavailable", `Speech provider "${this.id}" is not configured.`),
    );
  }
}

interface ProviderRegistryOptions {
  includeClientOnly?: boolean;
}

export class ProviderRegistry {
  private readonly llms = new Map<string, LlmProvider>();
  private readonly speech = new Map<string, SpeechProvider>();

  constructor(options: ProviderRegistryOptions = {}) {
    const includeClientOnly = options.includeClientOnly ?? true;

    for (const id of ["openai", "anthropic", "gemini", "ollama"] as const) {
      this.llms.set(id, new UnimplementedLlmProvider(id));
    }
    this.llms.set("mock", new MockLlmProvider());

    this.speech.set("mock", new MockSpeechProvider());
    if (includeClientOnly) {
      this.speech.set("browser", new BrowserSpeechProvider());
    } else {
      this.speech.set("browser", new UnimplementedSpeechProvider("browser"));
    }

    this.speech.set("openai-whisper", new UnimplementedSpeechProvider("openai-whisper"));
    this.speech.set("local-whisper", new StubSpeechProvider("local-whisper"));
    this.speech.set("gemini", new StubSpeechProvider("gemini"));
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
