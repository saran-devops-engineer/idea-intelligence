import { AppError, type AppErrorCode } from "@/domain/errors/app-error";

interface ProviderErrorShape {
  status?: number;
  code?: string;
  message?: string;
}

export function mapProviderError(error: unknown, providerId: string): AppError {
  if (error instanceof AppError) return error;

  const shape = error as ProviderErrorShape;
  const message =
    error instanceof Error ? error.message : (shape.message ?? "Speech provider failed");
  const status = shape.status;

  if (status === 401 || status === 403 || /api key/i.test(message)) {
    return new AppError("invalid_api_key", `Invalid API key for ${providerId}.`, error);
  }
  if (status === 429) {
    return new AppError("rate_limit", `Rate limited by ${providerId}.`, error);
  }
  if (status === 408 || /timeout/i.test(message)) {
    return new AppError("timeout", `Transcription timed out (${providerId}).`, error);
  }
  if (status === 503 || /unavailable/i.test(message)) {
    return new AppError("provider_unavailable", `Provider ${providerId} is unavailable.`, error);
  }
  if (/unsupported|format/i.test(message)) {
    return new AppError("unsupported_format", message, error);
  }
  if (/corrupt|invalid audio|empty/i.test(message)) {
    return new AppError("corrupted_recording", message, error);
  }
  if (/partial/i.test(message)) {
    return new AppError("partial_transcription", message, error);
  }
  if (/network|fetch failed|failed to fetch/i.test(message)) {
    return new AppError("network", message, error);
  }

  return new AppError("transcription", message, error);
}

export function mapOfflineError(): AppError {
  return new AppError(
    "offline",
    "Transcription is queued until you are back online. Your recording is saved.",
  );
}

export function assertNonEmptyAudio(blob: Blob): void {
  if (!blob || blob.size === 0) {
    throw new AppError("corrupted_recording", "Audio blob is empty or missing.");
  }
}

export function assertTranscriptText(text: string): void {
  if (!text || text.trim().length === 0) {
    throw new AppError("empty_transcript", "Transcription returned no text.");
  }
}

export function isRetryableError(code: AppErrorCode): boolean {
  return (
    code === "network" ||
    code === "offline" ||
    code === "rate_limit" ||
    code === "timeout" ||
    code === "provider_unavailable" ||
    code === "transcription"
  );
}
