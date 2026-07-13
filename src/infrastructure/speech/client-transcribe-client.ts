import type { TranscribeResult } from "@/domain/ports/speech-provider";
import type { SpeechProviderId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";
import { mapProviderError } from "@/infrastructure/speech/speech-error-mapper";
import { requiresServerProxy } from "@/infrastructure/speech/provider-source-map";

export interface TranscribeApiResponse {
  text: string;
  rawText?: string;
  language?: string | null;
  confidence?: number | null;
  durationMs?: number | null;
}

export async function transcribeViaApi(
  audio: Blob,
  providerId: SpeechProviderId,
  language?: string | null,
): Promise<TranscribeResult> {
  if (!requiresServerProxy(providerId)) {
    throw new AppError("validation", `Provider ${providerId} must run locally, not via API.`);
  }

  const form = new FormData();
  form.append("audio", audio, "recording.webm");
  form.append("provider", providerId);
  if (language) form.append("language", language);

  let response: Response;
  try {
    response = await fetch("/api/transcribe", { method: "POST", body: form });
  } catch (error) {
    throw mapProviderError(error, providerId);
  }

  if (!response.ok) {
    const body = (await safeJson(response)) as { error?: string; code?: string } | null;
    throw mapProviderError(
      {
        status: response.status,
        message: body?.error ?? `Transcription API failed (${response.status})`,
      },
      providerId,
    );
  }

  const payload = (await response.json()) as TranscribeApiResponse;
  const rawText = payload.rawText ?? payload.text ?? "";
  return {
    rawText,
    language: payload.language ?? language ?? null,
    confidence: payload.confidence ?? null,
    durationMs: payload.durationMs ?? null,
  };
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
