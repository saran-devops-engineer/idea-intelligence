import type {
  ChatMessage,
  ChatOptions,
  LlmChatResult,
  LlmProvider,
} from "@/domain/ports/ai-providers-llm";
import type { InterviewDepth } from "@/domain/schemas/interview";
import { DEPTH_QUESTION_LIMITS } from "@/domain/schemas/interview";
import { estimateTokenCount } from "@/infrastructure/ai/pricing";
import { promptManager } from "@/infrastructure/ai/prompts/prompt-manager";
import { buildMockKnowledgeDocument } from "@/infrastructure/ai/providers/mock-knowledge-builder";
import {
  GENERATION_SYSTEM_PROMPT,
  QUALITY_REVIEW_SYSTEM_PROMPT,
} from "@/infrastructure/ai/prompts/generation-prompts";

const SLOT_ORDER = [
  "problem",
  "audience",
  "context",
  "alternatives",
  "differentiation",
  "mvp",
  "risks",
  "success",
  "scope",
] as const;

/**
 * Deterministic offline LLM for development and zero-key flows.
 */
export class MockLlmProvider implements LlmProvider {
  readonly id = "mock";
  readonly defaultModel = "mock-v1";

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<LlmChatResult> {
    const started = Date.now();
    await delay(50);

    const system = messages.find((m) => m.role === "system")?.content ?? "";
    let content: string;

    if (system.includes("structured knowledge document") || system === GENERATION_SYSTEM_PROMPT) {
      content = JSON.stringify(buildGenerationPayload(messages));
    } else if (system.includes("rigorous editor") || system === QUALITY_REVIEW_SYSTEM_PROMPT) {
      content = JSON.stringify(buildQualityReviewPayload(messages));
    } else {
      content = JSON.stringify(buildInterviewPayload(messages));
    }

    const inputText = messages.map((m) => m.content).join(" ");
    return {
      content,
      model: options?.model ?? this.defaultModel,
      inputTokens: estimateTokenCount(inputText),
      outputTokens: estimateTokenCount(content),
      latencyMs: Date.now() - started,
    };
  }
}

function buildInterviewPayload(messages: ChatMessage[]) {
  const assistantMessages = messages.filter((m) => m.role === "assistant");
  const depth = parseDepth(messages) ?? "standard";
  const limit = DEPTH_QUESTION_LIMITS[depth];
  const turnIndex = assistantMessages.length;
  const done = turnIndex >= limit;
  const missingSlots = SLOT_ORDER.filter((_, index) => index >= turnIndex);
  const nextSlot = missingSlots[0] ?? "mvp";
  const progress = done ? 100 : Math.min(95, Math.round(((turnIndex + 1) / limit) * 100));

  return {
    done,
    question: done ? "" : promptManager.questionForSlot(nextSlot),
    progress,
    rationale: done
      ? "Enough context collected for structured idea generation."
      : `Still missing clarity on ${nextSlot}.`,
    missingSlots: done ? [] : missingSlots.slice(0, 3),
  };
}

function buildGenerationPayload(messages: ChatMessage[]) {
  const transcript = extractBlock(messages, "Voice transcript:");
  const interview = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .filter((m) => !m.content.startsWith("Voice transcript:") && !m.content.startsWith("Draft "))
    .map((m) => ({ role: m.role, content: m.content }));
  const ideaTitle = extractLine(messages, "Draft title:");
  return buildMockKnowledgeDocument({ transcript, interview, ideaTitle });
}

function buildQualityReviewPayload(messages: ChatMessage[]) {
  const draftMessage = [...messages].reverse().find((m) => m.content.includes("problemStatement"));
  let document = buildMockKnowledgeDocument({ transcript: "", interview: [] });
  if (draftMessage) {
    try {
      const parsed = JSON.parse(draftMessage.content) as typeof document;
      document = {
        ...document,
        ...parsed,
        completenessScore: Math.min(10, (parsed.completenessScore ?? 5) + 1),
      };
    } catch {
      // keep mock document
    }
  }

  return {
    consistencyIssues: [],
    missingSections: document.missingInformation,
    contradictions: [],
    weakReasoning: [],
    ambiguity: [],
    improvedDocument: document,
    reviewNotes: "Mock quality review applied minor completeness improvements.",
  };
}

function extractBlock(messages: ChatMessage[], prefix: string): string {
  const message = messages.find((m) => m.content.startsWith(prefix));
  if (!message) return "";
  return message.content.replace(prefix, "").split("\n")[0]?.trim() ?? "";
}

function extractLine(messages: ChatMessage[], prefix: string): string | undefined {
  for (const message of messages) {
    const line = message.content.split("\n").find((l) => l.startsWith(prefix));
    if (line) return line.replace(prefix, "").trim();
  }
  return undefined;
}

function parseDepth(messages: ChatMessage[]): InterviewDepth | null {
  for (const message of messages) {
    const match = message.content.match(/Interview depth:\s*(light|standard|deep)/i);
    if (match?.[1]) return match[1].toLowerCase() as InterviewDepth;
  }
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
