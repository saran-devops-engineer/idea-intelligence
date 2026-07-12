import type { AiProviderRegistry, LlmProvider, SpeechProvider } from "@/domain/providers/ai";
import { MockLlmProvider, MockSpeechProvider, BrowserSpeechProvider } from "@/infrastructure/ai/mock-providers";
import { OpenAiLlmProvider } from "@/infrastructure/ai/openai-llm";
import { OpenAiWhisperProvider } from "@/infrastructure/ai/openai-whisper";

export class ProviderRegistry implements AiProviderRegistry {
  private readonly llmProviders = new Map<string, LlmProvider>();
  private readonly speechProviders = new Map<string, SpeechProvider>();

  constructor(apiKey?: string) {
    const mockLlm = new MockLlmProvider();
    const mockSpeech = new MockSpeechProvider();
    this.llmProviders.set(mockLlm.id, mockLlm);
    this.speechProviders.set(mockSpeech.id, mockSpeech);
    this.speechProviders.set("browser", new BrowserSpeechProvider());

    if (apiKey) {
      const openai = new OpenAiLlmProvider(apiKey);
      const whisper = new OpenAiWhisperProvider(apiKey);
      this.llmProviders.set(openai.id, openai);
      this.speechProviders.set(whisper.id, whisper);
    }

    // Future-ready stubs map to mock until keys/adapters are added
    for (const id of ["anthropic", "gemini", "ollama", "deepseek"] as const) {
      if (!this.llmProviders.has(id)) {
        this.llmProviders.set(id, mockLlm);
      }
    }
  }

  getLlm(id = "openai"): LlmProvider {
    return this.llmProviders.get(id) ?? this.llmProviders.get("mock")!;
  }

  getSpeech(id = "openai-whisper"): SpeechProvider {
    return this.speechProviders.get(id) ?? this.speechProviders.get("mock")!;
  }
}

export function createServerRegistry(): ProviderRegistry {
  return new ProviderRegistry(process.env.OPENAI_API_KEY);
}
