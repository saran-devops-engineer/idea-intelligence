export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface InterviewTurnResult {
  done: boolean;
  question?: string;
  progress: number;
  rationale?: string;
}

export interface GenerateIdeaResult {
  document: import("@/domain/entities/idea").IdeaDocument;
}

export interface LlmProvider {
  readonly id: string;
  chat(messages: ChatMessage[], options?: { temperature?: number; json?: boolean }): Promise<string>;
  embed?(texts: string[]): Promise<number[][]>;
}

export interface SpeechProvider {
  readonly id: string;
  transcribe(audio: Blob, options?: { language?: string }): Promise<string>;
}

export interface AiProviderRegistry {
  getLlm(id?: string): LlmProvider;
  getSpeech(id?: string): SpeechProvider;
}
