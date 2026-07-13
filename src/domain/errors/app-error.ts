export type AppErrorCode =
  | "permission"
  | "offline"
  | "rate_limit"
  | "timeout"
  | "network"
  | "invalid_api_key"
  | "recording"
  | "empty_transcript"
  | "transcription"
  | "unsupported_format"
  | "corrupted_recording"
  | "provider_unavailable"
  | "partial_transcription"
  | "ai"
  | "validation"
  | "not_found"
  | "db_unavailable"
  | "corrupted_data"
  | "migration_failed"
  | "repository_failed"
  | "unknown";

export class AppError extends Error {
  readonly code: AppErrorCode;
  override readonly cause?: unknown;

  constructor(code: AppErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.cause = cause;
  }
}

export function toAppError(error: unknown, fallback: AppErrorCode = "unknown"): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError(fallback, error.message, error);
  return new AppError(fallback, "Unexpected error", error);
}

export const ERROR_USER_MESSAGES: Record<AppErrorCode, string> = {
  permission: "Permission is required to continue. Check browser settings and retry.",
  offline: "You appear to be offline. Changes are saved locally when possible.",
  rate_limit: "The AI provider is rate-limiting requests. Wait a moment and retry.",
  timeout: "The request timed out. Please try again.",
  network: "Network request failed. Check connectivity and retry.",
  invalid_api_key: "API key is missing or invalid. Update server environment variables.",
  recording: "Recording failed. Please try again.",
  empty_transcript: "Transcript was empty. Record again a bit longer or louder.",
  transcription: "Transcription failed. Your audio is saved — retry when ready.",
  unsupported_format: "This audio format is not supported for transcription.",
  corrupted_recording: "The recording could not be read. Try recording again.",
  provider_unavailable: "The speech provider is unavailable. Try again later or switch providers.",
  partial_transcription: "Only part of the recording was transcribed. Review or retry.",
  ai: "AI processing failed. Retry or enable Offline Mode in Settings.",
  validation: "Some data was invalid. Please review and try again.",
  not_found: "The requested item was not found.",
  db_unavailable: "Local storage is unavailable. Check browser settings and try again.",
  corrupted_data: "Stored data failed validation. Reset or re-import your backup.",
  migration_failed: "Database migration failed. Contact support or reset local data.",
  repository_failed: "A storage operation failed. Please retry.",
  unknown: "Something went wrong. Please try again.",
};

export function userMessageFor(error: unknown): string {
  const appError = toAppError(error);
  return ERROR_USER_MESSAGES[appError.code];
}
