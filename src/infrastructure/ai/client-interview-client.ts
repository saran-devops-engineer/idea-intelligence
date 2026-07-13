import type { InterviewTurn } from "@/domain/schemas/interview";
import type { LlmProviderId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";

export interface InterviewApiResponse extends InterviewTurn {
  telemetry?: {
    providerId: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    latencyMs: number;
    retries: number;
  };
}

export async function interviewViaApi(payload: {
  transcript: string;
  interview: Array<{ id: string; role: string; content: string; createdAt: string }>;
  depth: "light" | "standard" | "deep";
  provider: LlmProviderId;
  ideaId?: string;
  sessionId?: string;
}): Promise<InterviewApiResponse> {
  let response: Response;
  try {
    response = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new AppError("network", "Interview API request failed.", error);
  }

  if (!response.ok) {
    const body = (await safeJson(response)) as { error?: string } | null;
    throw new AppError("ai", body?.error ?? `Interview API failed (${response.status})`);
  }

  return (await response.json()) as InterviewApiResponse;
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
