import type { Idea, IdeaDocument, InterviewMessage, RelatedIdeaRef } from "@/domain/entities/idea";
import type { ChatMessage } from "@/domain/providers/ai";
import { ideaDocumentSchema, interviewTurnSchema } from "@/domain/schemas/idea";
import { GENERATE_SYSTEM_PROMPT, INTERVIEW_SYSTEM_PROMPT } from "@/infrastructure/ai/prompts";
import type { LlmProvider } from "@/domain/providers/ai";
import { cosineSimilarity } from "@/lib/utils";

export async function runInterviewTurn(params: {
  llm: LlmProvider;
  transcript: string;
  interview: InterviewMessage[];
  depth?: "light" | "standard" | "deep";
}): Promise<{ done: boolean; question?: string; progress: number; rationale?: string }> {
  const depthHint =
    params.depth === "light"
      ? "Ask at most 3 questions total."
      : params.depth === "deep"
        ? "Be thorough; up to 8 questions is fine."
        : "Aim for 4–6 high-leverage questions.";

  const history = params.interview
    .map((m) => `${m.role === "assistant" ? "AI" : "User"}: ${m.content}`)
    .join("\n");

  const messages: ChatMessage[] = [
    { role: "system", content: INTERVIEW_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Mode: interview\nDepth: ${params.depth ?? "standard"} (${depthHint})\n\nTranscript:\n${params.transcript}\n\nConversation so far:\n${history || "(none yet)"}`,
    },
  ];

  const raw = await params.llm.chat(messages, { json: true, temperature: 0.3 });
  const parsed = interviewTurnSchema.parse(JSON.parse(raw));
  return parsed;
}

export async function generateIdeaDocument(params: {
  llm: LlmProvider;
  transcript: string;
  interview: InterviewMessage[];
}): Promise<IdeaDocument> {
  const history = params.interview
    .map((m) => `${m.role === "assistant" ? "AI" : "User"}: ${m.content}`)
    .join("\n");

  const messages: ChatMessage[] = [
    { role: "system", content: GENERATE_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Transcript:\n${params.transcript}\n\nInterview:\n${history}`,
    },
  ];

  const raw = await params.llm.chat(messages, { json: true, temperature: 0.4 });
  return ideaDocumentSchema.parse(JSON.parse(raw));
}

export function ideaToEmbeddingText(idea: Idea): string {
  return [
    idea.document.title,
    idea.document.oneLineSummary,
    idea.document.problemStatement,
    idea.document.proposedSolution,
    idea.document.targetUsers,
    ...(idea.document.keywords ?? []),
    ...(idea.document.tags ?? []),
    idea.transcript,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function embedIdea(llm: LlmProvider, idea: Idea): Promise<number[]> {
  if (!llm.embed) return [];
  const [vec] = await llm.embed([ideaToEmbeddingText(idea)]);
  return vec ?? [];
}

export function findRelatedIdeas(
  source: Idea,
  candidates: Idea[],
  limit = 5,
  threshold = 0.72,
): RelatedIdeaRef[] {
  if (!source.embedding?.length) {
    return keywordRelated(source, candidates, limit);
  }

  return candidates
    .filter((c) => c.id !== source.id && c.status === "complete" && c.embedding?.length)
    .map((c) => {
      const similarity = cosineSimilarity(source.embedding!, c.embedding!);
      return {
        ideaId: c.id,
        title: c.document.title || "Untitled",
        similarity,
        reason: similarityReason(similarity, source, c),
      };
    })
    .filter((r) => r.similarity >= threshold)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

function keywordRelated(source: Idea, candidates: Idea[], limit: number): RelatedIdeaRef[] {
  const sourceTokens = new Set(
    [
      ...(source.document.keywords ?? []),
      ...(source.document.tags ?? []),
      ...(source.document.title?.toLowerCase().split(/\W+/) ?? []),
    ]
      .map((t) => t.toLowerCase())
      .filter(Boolean),
  );

  return candidates
    .filter((c) => c.id !== source.id && c.status === "complete")
    .map((c) => {
      const tokens = [
        ...(c.document.keywords ?? []),
        ...(c.document.tags ?? []),
        ...(c.document.title?.toLowerCase().split(/\W+/) ?? []),
      ].map((t) => t.toLowerCase());
      const overlap = tokens.filter((t) => sourceTokens.has(t)).length;
      const similarity = Math.min(1, overlap / Math.max(3, sourceTokens.size));
      return {
        ideaId: c.id,
        title: c.document.title || "Untitled",
        similarity,
        reason: overlap > 0 ? `Shares ${overlap} topical signals` : "Weak topical overlap",
      };
    })
    .filter((r) => r.similarity >= 0.25)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

function similarityReason(similarity: number, a: Idea, b: Idea): string {
  const sharedTags = (a.document.tags ?? []).filter((t) => (b.document.tags ?? []).includes(t));
  if (sharedTags.length) return ` overlapping tags: ${sharedTags.slice(0, 3).join(", ")}`;
  if (similarity > 0.85) return "Very similar problem/solution framing";
  if (similarity > 0.78) return "Related concept space";
  return "Conceptually adjacent";
}
