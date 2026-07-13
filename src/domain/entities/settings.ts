import type { LlmProviderId, SpeechProviderId, ThemeMode } from "@/domain/types/ids";

export interface ExportPreferences {
  format: "json";
  includeAttachments: boolean;
  includeEmbeddings: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  llmProvider: LlmProviderId;
  speechProvider: SpeechProviderId;
  language: string;
  offlineMode: boolean;
  interviewDepth: "light" | "standard" | "deep";
  exportPreferences: ExportPreferences;
}

export const DEFAULT_EXPORT_PREFERENCES: ExportPreferences = {
  format: "json",
  includeAttachments: true,
  includeEmbeddings: false,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  llmProvider: "openai",
  speechProvider: "openai-whisper",
  language: "en",
  offlineMode: false,
  interviewDepth: "standard",
  exportPreferences: DEFAULT_EXPORT_PREFERENCES,
};
