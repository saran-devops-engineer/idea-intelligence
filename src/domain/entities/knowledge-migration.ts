import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import { GENERATION_PROMPT_VERSION } from "@/domain/schemas/knowledge";

const UNKNOWN = "Unknown — not discussed in interview.";

/** Maps legacy IdeaDocumentDraft-shaped records to KnowledgeDocument. */
export function legacyDocumentToKnowledge(
  legacy: Record<string, unknown>,
  meta?: {
    title?: string;
    sourceRecordingId?: string | null;
    conversationId?: string | null;
    versionNumber?: number;
  },
): KnowledgeDocument {
  const str = (key: string, fallback = "") =>
    typeof legacy[key] === "string" ? (legacy[key] as string) : fallback;
  const arr = (key: string) => (Array.isArray(legacy[key]) ? (legacy[key] as string[]) : []);

  return {
    title: meta?.title ?? str("title", "Untitled idea"),
    oneLineSummary: str("oneLineSummary", str("proposedSolution", "Voice-captured idea")),
    category: typeof legacy.category === "string" ? legacy.category : null,
    tags: arr("tags").length ? arr("tags") : arr("keywords"),

    problemStatement: str("problemStatement", UNKNOWN),
    whyItMatters: str("whyItMatters", str("opportunity", UNKNOWN)),
    currentSolutions: str("currentSolutions", UNKNOWN),
    limitationsOfExistingSolutions: str(
      "limitationsOfExistingSolutions",
      str("whyCurrentSolutionsFail", UNKNOWN),
    ),

    targetAudience: str("targetAudience", UNKNOWN),
    userPersonas: arr("userPersonas"),
    primaryBeneficiaries: arr("primaryBeneficiaries"),

    proposedSolution: str("proposedSolution", UNKNOWN),
    uniqueValueProposition: str("uniqueValueProposition", UNKNOWN),
    coreWorkflow: str("coreWorkflow", UNKNOWN),
    benefits: arr("benefits"),

    suggestedArchitecture: str("suggestedArchitecture", str("technicalArchitecture", UNKNOWN)),
    technicalChallenges: arr("technicalChallenges").length
      ? arr("technicalChallenges")
      : arr("challenges"),
    dependencies: arr("dependencies"),
    risks: arr("risks"),
    scalabilityConsiderations: str("scalabilityConsiderations", UNKNOWN),

    mvpScope: str("mvpScope", str("mvp", UNKNOWN)),
    futureRoadmap: arr("futureRoadmap"),
    competitiveAdvantages: arr("competitiveAdvantages"),
    successMetrics: arr("successMetrics"),

    nextActions: arr("nextActions").length ? arr("nextActions") : arr("actionItems"),
    milestones: arr("milestones"),
    estimatedEffort: str("estimatedEffort", str("estimatedBuildTime", UNKNOWN)),
    priority: (legacy.priority as KnowledgeDocument["priority"]) ?? "medium",

    confidenceScore: typeof legacy.confidenceScore === "number" ? legacy.confidenceScore : 5,
    completenessScore:
      typeof legacy.completenessScore === "number"
        ? legacy.completenessScore
        : typeof legacy.aiQualityScore === "number"
          ? legacy.aiQualityScore
          : 5,
    missingInformation: arr("missingInformation"),
    followUpRecommendations: arr("followUpRecommendations"),
    openQuestions: arr("openQuestions"),

    sourceRecordingId: meta?.sourceRecordingId ?? null,
    conversationId: meta?.conversationId ?? null,
    versionNumber: meta?.versionNumber ?? 1,
    promptVersion: str("promptVersion", GENERATION_PROMPT_VERSION.toString()),
  };
}

export function createEmptyKnowledgeDocument(title: string): KnowledgeDocument {
  return legacyDocumentToKnowledge({}, { title, versionNumber: 1 });
}
