import type { LlmProviderId } from "@/domain/types/ids";

/** Rough per-1M-token pricing (USD) for cost estimation — not billing-grade. */
const PRICING: Record<string, { input: number; output: number }> = {
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
  "gpt-4o": { input: 2.5, output: 10 },
  "claude-3-5-sonnet": { input: 3, output: 15 },
  "gemini-1.5-flash": { input: 0.075, output: 0.3 },
  llama3: { input: 0, output: 0 },
  mock: { input: 0, output: 0 },
};

export function estimateTokenCount(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateCostUsd(
  providerId: LlmProviderId,
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const key = model in PRICING ? model : providerId === "mock" ? "mock" : "gpt-4o-mini";
  const rates = PRICING[key] ?? PRICING["gpt-4o-mini"]!;
  const inputCost = (inputTokens / 1_000_000) * rates.input;
  const outputCost = (outputTokens / 1_000_000) * rates.output;
  return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000;
}
