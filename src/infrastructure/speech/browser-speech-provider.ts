import { AppError } from "@/domain/errors/app-error";
import type {
  SpeechProvider,
  TranscribeOptions,
  TranscribeResult,
} from "@/domain/ports/speech-provider";
import {
  assertNonEmptyAudio,
  assertTranscriptText,
} from "@/infrastructure/speech/speech-error-mapper";

/**
 * Browser Speech API adapter — best-effort for short clips in supported browsers.
 * Full recordings should use a server provider (Whisper) in production.
 */
export class BrowserSpeechProvider implements SpeechProvider {
  readonly id = "browser";

  async transcribe(audio: Blob, options?: TranscribeOptions): Promise<TranscribeResult> {
    assertNonEmptyAudio(audio);
    if (typeof window === "undefined") {
      throw new AppError("provider_unavailable", "Browser speech runs only in the client.");
    }

    const RecognitionCtor =
      window.SpeechRecognition ??
      (window as Window & { webkitSpeechRecognition?: typeof SpeechRecognition })
        .webkitSpeechRecognition;

    if (!RecognitionCtor) {
      throw new AppError(
        "provider_unavailable",
        "Browser Speech Recognition is not supported in this environment.",
      );
    }

    const rawText = await recognizeBlob(RecognitionCtor, audio, options?.language);
    assertTranscriptText(rawText);

    return {
      rawText,
      language: options?.language ?? null,
      confidence: 0.75,
      durationMs: null,
    };
  }
}

async function recognizeBlob(
  RecognitionCtor: typeof SpeechRecognition,
  audio: Blob,
  language?: string,
): Promise<string> {
  const url = URL.createObjectURL(audio);
  try {
    const audioEl = new Audio(url);
    await audioEl.play().catch(() => undefined);

    return await new Promise<string>((resolve, reject) => {
      const recognition = new RecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = false;
      if (language) recognition.lang = language;

      const parts: string[] = [];
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result?.isFinal) parts.push(result[0]?.transcript ?? "");
        }
      };
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        reject(new AppError("transcription", event.error || "Speech recognition failed"));
      };
      recognition.onend = () => {
        resolve(parts.join(" ").trim());
      };

      recognition.start();
      audioEl.onended = () => recognition.stop();
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
