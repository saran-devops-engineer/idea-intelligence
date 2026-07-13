import { AppError } from "@/domain/errors/app-error";
import type {
  SpeechProvider,
  TranscribeOptions,
  TranscribeResult,
} from "@/domain/ports/speech-provider";

/** Placeholder for providers scheduled after Phase 5 (local Whisper, Gemini). */
export class StubSpeechProvider implements SpeechProvider {
  constructor(readonly id: string) {}

  transcribe(..._args: [Blob, TranscribeOptions?]): Promise<TranscribeResult> {
    void _args;
    return Promise.reject(
      new AppError("provider_unavailable", `Speech provider "${this.id}" is not implemented yet.`),
    );
  }
}
