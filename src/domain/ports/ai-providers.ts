export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  json?: boolean;
}

/** Port — implementations live in infrastructure. No business logic here. */
export interface LlmProvider {
  readonly id: string;
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  embed?(texts: string[]): Promise<number[][]>;
}

export interface TranscribeOptions {
  language?: string;
}

export interface SpeechProvider {
  readonly id: string;
  transcribe(audio: Blob, options?: TranscribeOptions): Promise<string>;
}
