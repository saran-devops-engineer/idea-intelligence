export interface TranscribeOptions {
  language?: string;
  mimeType?: string;
}

export interface TranscribeResult {
  rawText: string;
  language?: string | null;
  confidence?: number | null;
  durationMs?: number | null;
}

export interface SpeechProvider {
  readonly id: string;
  transcribe(audio: Blob, options?: TranscribeOptions): Promise<TranscribeResult>;
}
