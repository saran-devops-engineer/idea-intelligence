import type { LlmProviderId, SpeechProviderId, ThemeMode } from "@/domain/types/ids";

export interface AppSettings {
  theme: ThemeMode;
  llmProvider: LlmProviderId;
  speechProvider: SpeechProviderId;
  offlineMode: boolean;
  interviewDepth: "light" | "standard" | "deep";
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  llmProvider: "openai",
  speechProvider: "openai-whisper",
  offlineMode: false,
  interviewDepth: "standard",
};
