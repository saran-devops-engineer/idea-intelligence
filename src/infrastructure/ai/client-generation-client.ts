import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import type { LlmProviderId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";

export async function generateViaApi(payload: {
  transcript: string;
  interview: Array<{ id: string; role: string; content: string; createdAt: string }>;
  ideaTitle?: string;
  ideaSummary?: string;
  provider: LlmProviderId;
  ideaId?: string;
  runQualityReview?: boolean;
}): Promise<KnowledgeDocument> {
  let response: Response;
  try {
    response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new AppError("network", "Generation API request failed.", error);
  }

  if (!response.ok) {
    const body = (await safeJson(response)) as { error?: string } | null;
    throw new AppError("ai", body?.error ?? `Generation API failed (${response.status})`);
  }

  const result = (await response.json()) as { document: KnowledgeDocument };
  return result.document;
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
