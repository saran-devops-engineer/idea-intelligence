export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  json?: boolean;
  model?: string;
}

export interface LlmChatResult {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

/** Port — implementations live in infrastructure. No business logic here. */
export interface LlmProvider {
  readonly id: string;
  readonly defaultModel: string;
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<LlmChatResult>;
  embed?(texts: string[]): Promise<number[][]>;
}
