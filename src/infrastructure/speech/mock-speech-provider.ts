import type {
  SpeechProvider,
  TranscribeOptions,
  TranscribeResult,
} from "@/domain/ports/speech-provider";
import {
  assertNonEmptyAudio,
  assertTranscriptText,
} from "@/infrastructure/speech/speech-error-mapper";

const MOCK_PHRASES = [
  "I have an idea for a productivity tool that surfaces context while you work.",
  "What if voice notes automatically became structured knowledge documents?",
  "A weekly ritual to review captured ideas with scores and next steps.",
];

export class MockSpeechProvider implements SpeechProvider {
  readonly id = "mock";

  async transcribe(audio: Blob, options?: TranscribeOptions): Promise<TranscribeResult> {
    assertNonEmptyAudio(audio);
    await delay(80);
    const index = Math.abs(hashBlobSize(audio.size)) % MOCK_PHRASES.length;
    const rawText = `um ${MOCK_PHRASES[index]}`;
    assertTranscriptText(rawText);
    return {
      rawText,
      language: options?.language ?? "en",
      confidence: 0.9,
      durationMs: null,
    };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hashBlobSize(size: number): number {
  return size % 997;
}
