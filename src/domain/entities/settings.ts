export type LlmProviderId = "openai" | "anthropic" | "gemini" | "ollama" | "deepseek" | "mock";

export type SpeechProviderId = "openai-whisper" | "browser" | "mock";

export type ThemeMode = "system" | "light" | "dark";

export interface AppSettings {
  theme: ThemeMode;
  llmProvider: LlmProviderId;
  speechProvider: SpeechProviderId;
  offlineMode: boolean;
  autoInterview: boolean;
  interviewDepth: "light" | "standard" | "deep";
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  llmProvider: "openai",
  speechProvider: "openai-whisper",
  offlineMode: false,
  autoInterview: true,
  interviewDepth: "standard",
};
