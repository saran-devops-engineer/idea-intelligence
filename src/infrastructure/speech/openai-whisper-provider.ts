import type {
  SpeechProvider,
  TranscribeOptions,
  TranscribeResult,
} from "@/domain/ports/speech-provider";
import {
  assertNonEmptyAudio,
  assertTranscriptText,
  mapProviderError,
} from "@/infrastructure/speech/speech-error-mapper";

const WHISPER_URL = "https://api.openai.com/v1/audio/transcriptions";
const MAX_BYTES = 25 * 1024 * 1024;

export class OpenAIWhisperProvider implements SpeechProvider {
  readonly id = "openai-whisper";

  constructor(private readonly apiKey: string) {
    if (!apiKey) {
      throw mapProviderError({ message: "OpenAI API key is missing" }, this.id);
    }
  }

  async transcribe(audio: Blob, options?: TranscribeOptions): Promise<TranscribeResult> {
    assertNonEmptyAudio(audio);
    if (audio.size > MAX_BYTES) {
      throw mapProviderError({ message: "Audio exceeds Whisper upload limit (25MB)." }, this.id);
    }

    const form = new FormData();
    const fileName = mimeToExtension(options?.mimeType ?? audio.type);
    form.append("file", audio, `recording.${fileName}`);
    form.append("model", "whisper-1");
    form.append("response_format", "verbose_json");
    if (options?.language) {
      form.append("language", options.language);
    }

    let response: Response;
    try {
      response = await fetch(WHISPER_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${this.apiKey}` },
        body: form,
      });
    } catch (error) {
      throw mapProviderError(error, this.id);
    }

    if (!response.ok) {
      const body = await safeJson(response);
      throw mapProviderError(
        {
          status: response.status,
          message: extractMessage(body) ?? `Whisper request failed (${response.status})`,
        },
        this.id,
      );
    }

    const payload = (await response.json()) as WhisperVerboseResponse;
    const rawText = payload.text?.trim() ?? "";
    assertTranscriptText(rawText);

    return {
      rawText,
      language: payload.language ?? options?.language ?? null,
      confidence: estimateConfidence(payload),
      durationMs: payload.duration ? Math.round(payload.duration * 1000) : null,
    };
  }
}

interface WhisperVerboseResponse {
  text?: string;
  language?: string;
  duration?: number;
  segments?: Array<{ avg_logprob?: number; no_speech_prob?: number }>;
}

function estimateConfidence(payload: WhisperVerboseResponse): number | null {
  const segments = payload.segments;
  if (!segments?.length) return null;
  const scores = segments.map((segment) => {
    const speech = 1 - (segment.no_speech_prob ?? 0.2);
    const logprob = segment.avg_logprob ?? -0.5;
    const normalized = Math.min(1, Math.max(0, (logprob + 1) / 1));
    return (speech + normalized) / 2;
  });
  const avg = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  return Math.round(avg * 100) / 100;
}

function mimeToExtension(mime: string): string {
  if (mime.includes("mp4") || mime.includes("m4a")) return "m4a";
  if (mime.includes("mpeg") || mime.includes("mp3")) return "mp3";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function extractMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const error = (body as { error?: { message?: string } }).error;
  return error?.message;
}
