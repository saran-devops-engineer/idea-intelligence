/** Shared branded identifiers — domain layer only. */

export type IdeaId = string;
export type ConversationId = string;
export type TranscriptId = string;
export type AnalysisId = string;
export type TagId = string;
export type CategoryId = string;
export type AttachmentId = string;
export type VersionId = string;

export type IdeaStatus =
  "draft" | "recording" | "transcribing" | "interviewing" | "generating" | "complete";

export type ThemeMode = "system" | "light" | "dark";

export type LlmProviderId = "openai" | "anthropic" | "gemini" | "ollama" | "mock";

export type SpeechProviderId = "browser" | "openai-whisper" | "local-whisper" | "gemini" | "mock";
