import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import { GENERATION_PROMPT_VERSION } from "@/domain/schemas/knowledge";

const UNKNOWN = "Unknown — not discussed in interview.";

export function buildMockKnowledgeDocument(input: {
  transcript: string;
  interview: Array<{ role: string; content: string }>;
  ideaTitle?: string;
  sourceRecordingId?: string | null;
  conversationId?: string | null;
  versionNumber?: number;
}): KnowledgeDocument {
  const userAnswers = input.interview.filter((m) => m.role === "user").map((m) => m.content);
  const combined = [input.transcript, ...userAnswers].join(" ").toLowerCase();
  const title =
    input.ideaTitle && input.ideaTitle !== "Voice capture"
      ? input.ideaTitle
      : (extractTitle(input.transcript) ?? "Captured idea");

  const hasProblem = /problem|pain|frustrat|struggle|need/.test(combined);
  const hasAudience = /user|people|team|developer|founder|worker/.test(combined);
  const hasMvp = /mvp|minimum|simple|first version|prototype/.test(combined);

  const missing: string[] = [];
  if (!hasAudience) missing.push("Target audience specifics");
  if (!hasMvp) missing.push("MVP scope details");
  if (!/risk|fail|block/.test(combined)) missing.push("Risk assessment");

  return {
    title,
    oneLineSummary: summarize(input.transcript) || title,
    category: null,
    tags: extractTags(combined),

    problemStatement: hasProblem ? firstSentence(input.transcript) : UNKNOWN,
    whyItMatters: hasProblem ? "Addresses a recurring friction in the user's workflow." : UNKNOWN,
    currentSolutions: /spreadsheet|notes|reminder|todo/.test(combined)
      ? "People rely on ad-hoc notes, reminders, or generic productivity tools."
      : UNKNOWN,
    limitationsOfExistingSolutions:
      "Existing tools are fragmented and do not preserve reasoning context.",

    targetAudience: hasAudience ? "Knowledge workers capturing ideas on the go" : UNKNOWN,
    userPersonas: hasAudience ? ["Busy professional", "Product thinker"] : [],
    primaryBeneficiaries: hasAudience ? ["Individual creators", "Small product teams"] : [],

    proposedSolution: summarize(input.transcript) || UNKNOWN,
    uniqueValueProposition: "Transforms spontaneous voice into structured, revisitable knowledge.",
    coreWorkflow: "Record → transcribe → interview → structured document → refine over time.",
    benefits: ["Preserves reasoning", "Reduces capture friction", "Creates actionable briefs"],

    suggestedArchitecture:
      "Local-first PWA with IndexedDB, server-proxied AI, provider abstraction.",
    technicalChallenges: ["Offline sync", "Provider cost control", "Long-form document editing"],
    dependencies: ["Speech-to-text pipeline", "AI orchestrator", "Versioned storage"],
    risks: ["Over-reliance on AI inference", "Incomplete interviews leading to gaps"],
    scalabilityConsiderations: "Chunked processing and background queues for large recordings.",

    mvpScope: hasMvp
      ? "Voice capture, transcription, interview, and structured document output."
      : UNKNOWN,
    futureRoadmap: ["Semantic search", "Idea scoring", "Execution planning"],
    competitiveAdvantages: ["Thinking-first workflow", "Offline-friendly architecture"],
    successMetrics: ["Time-to-first-document", "User return rate", "Edit frequency"],

    nextActions: ["Validate with 3 users", "Ship MVP scope", "Review generated document weekly"],
    milestones: ["MVP document generation", "Editable knowledge screen", "Version history"],
    estimatedEffort: "4–8 weeks for MVP",
    priority: "high",

    confidenceScore: Math.min(9, 5 + userAnswers.length * 0.5),
    completenessScore: Math.min(
      9,
      4 + (hasProblem ? 1 : 0) + (hasAudience ? 1 : 0) + (hasMvp ? 1 : 0),
    ),
    missingInformation: missing,
    followUpRecommendations: missing.length
      ? ["Run a follow-up interview on missing areas", "Add concrete success metrics"]
      : ["Proceed to validation with target users"],
    openQuestions: missing,

    sourceRecordingId: input.sourceRecordingId ?? null,
    conversationId: input.conversationId ?? null,
    versionNumber: input.versionNumber ?? 1,
    promptVersion: String(GENERATION_PROMPT_VERSION),
  };
}

function extractTitle(transcript: string): string | null {
  const trimmed = transcript.trim();
  if (!trimmed) return null;
  const sentence = trimmed.split(/[.!?]/)[0]?.trim();
  if (!sentence) return null;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1).slice(0, 80);
}

function summarize(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.length > 160 ? `${trimmed.slice(0, 157)}...` : trimmed;
}

function firstSentence(text: string): string {
  const match = text.trim().match(/^[^.!?]+[.!?]?/);
  return match?.[0]?.trim() ?? text.trim();
}

function extractTags(text: string): string[] {
  const tags = new Set<string>();
  if (/ai|llm|gpt/.test(text)) tags.add("ai");
  if (/product|mvp|startup/.test(text)) tags.add("product");
  if (/voice|audio|record/.test(text)) tags.add("voice");
  if (/workflow|productivity/.test(text)) tags.add("productivity");
  return [...tags];
}
