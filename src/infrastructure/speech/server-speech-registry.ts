import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { configService } from "@/infrastructure/config/env-config";
import { MockSpeechProvider } from "@/infrastructure/speech/mock-speech-provider";
import { OpenAIWhisperProvider } from "@/infrastructure/speech/openai-whisper-provider";
import { StubSpeechProvider } from "@/infrastructure/speech/stub-speech-provider";

/** Server-only speech providers (API keys stay server-side). */
export function createServerSpeechRegistry(): ProviderRegistry {
  const registry = new ProviderRegistry({ includeClientOnly: false });
  const secrets = configService.getServerSecrets();

  registry.registerSpeech(new MockSpeechProvider());

  if (secrets.openaiApiKey) {
    registry.registerSpeech(new OpenAIWhisperProvider(secrets.openaiApiKey));
  }

  registry.registerSpeech(new StubSpeechProvider("gemini"));
  registry.registerSpeech(new StubSpeechProvider("local-whisper"));

  return registry;
}
