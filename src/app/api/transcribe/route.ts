import { NextResponse } from "next/server";
import { AppError, toAppError } from "@/domain/errors/app-error";
import { speechProviderIdSchema } from "@/domain/schemas";
import { createServerSpeechRegistry } from "@/infrastructure/speech/server-speech-registry";
import { configService } from "@/infrastructure/config/env-config";
import {
  assertNonEmptyAudio,
  assertTranscriptText,
} from "@/infrastructure/speech/speech-error-mapper";
import { normalizeTranscript } from "@/application/speech/transcript-normalizer";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request): Promise<Response> {
  try {
    const form = await request.formData();
    const audio = form.get("audio");
    const providerField = form.get("provider");
    const languageField = form.get("language");

    if (!(audio instanceof Blob)) {
      throw new AppError("validation", "Missing audio file.");
    }
    assertNonEmptyAudio(audio);
    if (audio.size > MAX_UPLOAD_BYTES) {
      throw new AppError("unsupported_format", "Audio exceeds maximum upload size (25MB).");
    }

    const providerParsed = speechProviderIdSchema.safeParse(providerField ?? "openai-whisper");
    if (!providerParsed.success) {
      throw new AppError("validation", "Invalid speech provider.");
    }

    const registry = createServerSpeechRegistry();
    const secrets = configService.getServerSecrets();
    let providerId = providerParsed.data;
    if (providerId === "openai-whisper" && !secrets.openaiApiKey) {
      providerId = "mock";
    }

    const provider = registry.getSpeech(providerId);
    const language = typeof languageField === "string" ? languageField : undefined;

    const result = await provider.transcribe(audio, {
      language,
      mimeType: audio.type,
    });
    assertTranscriptText(result.rawText);
    const text = normalizeTranscript(result.rawText);

    return NextResponse.json({
      text,
      rawText: result.rawText,
      language: result.language ?? null,
      confidence: result.confidence ?? null,
      durationMs: result.durationMs ?? null,
    });
  } catch (error) {
    const appError = toAppError(error, "transcription");
    const status = statusFor(appError.code);
    return NextResponse.json({ error: appError.message, code: appError.code }, { status });
  }
}

function statusFor(code: AppError["code"]): number {
  switch (code) {
    case "validation":
    case "unsupported_format":
    case "corrupted_recording":
    case "empty_transcript":
      return 400;
    case "invalid_api_key":
      return 401;
    case "rate_limit":
      return 429;
    case "timeout":
      return 408;
    case "provider_unavailable":
      return 503;
    case "offline":
    case "network":
      return 502;
    default:
      return 500;
  }
}
