import { AppError } from "@/domain/errors/app-error";
import type {
  ChatMessage,
  ChatOptions,
  LlmChatResult,
  LlmProvider,
} from "@/domain/ports/ai-providers-llm";
import { estimateTokenCount } from "@/infrastructure/ai/pricing";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

export class OpenAILlmProvider implements LlmProvider {
  readonly id = "openai";
  readonly defaultModel = "gpt-4o-mini";

  constructor(private readonly apiKey: string) {
    if (!apiKey) {
      throw new AppError("invalid_api_key", "OpenAI API key is missing.");
    }
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<LlmChatResult> {
    const started = Date.now();
    const model = options?.model ?? this.defaultModel;

    const body: Record<string, unknown> = {
      model,
      messages,
      temperature: options?.temperature ?? 0.4,
    };
    if (options?.json) {
      body.response_format = { type: "json_object" };
    }

    let response: Response;
    try {
      response = await fetch(OPENAI_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    } catch (error) {
      throw new AppError("network", "OpenAI request failed.", error);
    }

    if (!response.ok) {
      const payload = await safeJson(response);
      const message = extractErrorMessage(payload) ?? `OpenAI error (${response.status})`;
      if (response.status === 401) throw new AppError("invalid_api_key", message);
      if (response.status === 429) throw new AppError("rate_limit", message);
      if (response.status === 408) throw new AppError("timeout", message);
      throw new AppError("ai", message);
    }

    const payload = (await response.json()) as OpenAIChatResponse;
    const content = payload.choices?.[0]?.message?.content?.trim() ?? "";
    if (!content) throw new AppError("ai", "OpenAI returned empty content.");

    return {
      content,
      model: payload.model ?? model,
      inputTokens: payload.usage?.prompt_tokens ?? estimateTokenCount(JSON.stringify(messages)),
      outputTokens: payload.usage?.completion_tokens ?? estimateTokenCount(content),
      latencyMs: Date.now() - started,
    };
  }
}

interface OpenAIChatResponse {
  model?: string;
  choices?: Array<{ message?: { content?: string } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function extractErrorMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const error = (body as { error?: { message?: string } }).error;
  return error?.message;
}
