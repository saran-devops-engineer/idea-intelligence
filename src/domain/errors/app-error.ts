export type AppErrorCode =
  | "permission"
  | "offline"
  | "rate_limit"
  | "timeout"
  | "network"
  | "invalid_api_key"
  | "recording"
  | "empty_transcript"
  | "ai"
  | "validation"
  | "not_found"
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
  ai: "AI processing failed. Retry or enable Offline Mode in Settings.",
  validation: "Some data was invalid. Please review and try again.",
  not_found: "The requested item was not found.",
  unknown: "Something went wrong. Please try again.",
};

export function userMessageFor(error: unknown): string {
  const appError = toAppError(error);
  return ERROR_USER_MESSAGES[appError.code];
}
