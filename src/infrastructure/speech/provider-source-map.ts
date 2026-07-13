import type { TranscriptionSource } from "@/domain/entities/transcript";
import type { SpeechProviderId } from "@/domain/types/ids";

/** Maps configured provider ids to persisted transcript source labels. */
export function providerIdToSource(providerId: SpeechProviderId): TranscriptionSource {
  switch (providerId) {
    case "openai-whisper":
      return "whisper";
    case "browser":
      return "browser";
    case "mock":
      return "mock";
    case "gemini":
      return "gemini";
    case "local-whisper":
      return "local-whisper";
    default:
      return "mock";
  }
}

export const SERVER_SPEECH_PROVIDERS: ReadonlySet<SpeechProviderId> = new Set([
  "openai-whisper",
  "gemini",
]);

export function requiresServerProxy(providerId: SpeechProviderId): boolean {
  return SERVER_SPEECH_PROVIDERS.has(providerId);
}
