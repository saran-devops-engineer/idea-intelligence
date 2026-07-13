import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";

export type KnowledgeFieldType = "text" | "textarea" | "stringArray" | "priority";

export interface KnowledgeFieldConfig {
  key: keyof KnowledgeDocument;
  label: string;
  type: KnowledgeFieldType;
}

export interface KnowledgeSectionConfig {
  id: string;
  title: string;
  description: string;
  fields: KnowledgeFieldConfig[];
}

export const KNOWLEDGE_SECTIONS: KnowledgeSectionConfig[] = [
  {
    id: "identity",
    title: "Identity",
    description: "How this idea is named, summarized, and categorized.",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "oneLineSummary", label: "One-line summary", type: "textarea" },
      { key: "category", label: "Category", type: "text" },
      { key: "tags", label: "Tags", type: "stringArray" },
    ],
  },
  {
    id: "problem",
    title: "Problem",
    description: "The friction this idea addresses and why it matters.",
    fields: [
      { key: "problemStatement", label: "Problem statement", type: "textarea" },
      { key: "whyItMatters", label: "Why it matters", type: "textarea" },
      { key: "currentSolutions", label: "Current solutions", type: "textarea" },
      { key: "limitationsOfExistingSolutions", label: "Limitations", type: "textarea" },
    ],
  },
  {
    id: "users",
    title: "Users",
    description: "Who benefits and how they experience the problem.",
    fields: [
      { key: "targetAudience", label: "Target audience", type: "textarea" },
      { key: "userPersonas", label: "User personas", type: "stringArray" },
      { key: "primaryBeneficiaries", label: "Primary beneficiaries", type: "stringArray" },
    ],
  },
  {
    id: "solution",
    title: "Solution",
    description: "The proposed approach and unique value.",
    fields: [
      { key: "proposedSolution", label: "Proposed solution", type: "textarea" },
      { key: "uniqueValueProposition", label: "Unique value proposition", type: "textarea" },
      { key: "coreWorkflow", label: "Core workflow", type: "textarea" },
      { key: "benefits", label: "Benefits", type: "stringArray" },
    ],
  },
  {
    id: "technical",
    title: "Technical",
    description: "Architecture, dependencies, and engineering risks.",
    fields: [
      { key: "suggestedArchitecture", label: "Suggested architecture", type: "textarea" },
      { key: "technicalChallenges", label: "Technical challenges", type: "stringArray" },
      { key: "dependencies", label: "Dependencies", type: "stringArray" },
      { key: "risks", label: "Risks", type: "stringArray" },
      { key: "scalabilityConsiderations", label: "Scalability", type: "textarea" },
    ],
  },
  {
    id: "product",
    title: "Product",
    description: "MVP scope, roadmap, and success criteria.",
    fields: [
      { key: "mvpScope", label: "MVP scope", type: "textarea" },
      { key: "futureRoadmap", label: "Future roadmap", type: "stringArray" },
      { key: "competitiveAdvantages", label: "Competitive advantages", type: "stringArray" },
      { key: "successMetrics", label: "Success metrics", type: "stringArray" },
    ],
  },
  {
    id: "execution",
    title: "Execution",
    description: "Next actions, milestones, and priority.",
    fields: [
      { key: "nextActions", label: "Next actions", type: "stringArray" },
      { key: "milestones", label: "Milestones", type: "stringArray" },
      { key: "estimatedEffort", label: "Estimated effort", type: "text" },
      { key: "priority", label: "Priority", type: "priority" },
    ],
  },
  {
    id: "ai-analysis",
    title: "AI Analysis",
    description: "Confidence, gaps, and follow-up recommendations.",
    fields: [
      { key: "confidenceScore", label: "Confidence score", type: "text" },
      { key: "completenessScore", label: "Completeness score", type: "text" },
      { key: "missingInformation", label: "Missing information", type: "stringArray" },
      { key: "followUpRecommendations", label: "Follow-up recommendations", type: "stringArray" },
      { key: "openQuestions", label: "Open questions", type: "stringArray" },
    ],
  },
];

export function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.filter(Boolean).join("\n");
  return String(value);
}

export function sectionToCopyText(
  section: KnowledgeSectionConfig,
  document: KnowledgeDocument,
): string {
  const lines = [`## ${section.title}`, ""];
  for (const field of section.fields) {
    const raw = document[field.key];
    if (field.key === "confidenceScore" || field.key === "completenessScore") {
      lines.push(`**${field.label}:** ${raw}/10`);
    } else {
      lines.push(`**${field.label}**`, formatFieldValue(raw), "");
    }
  }
  return lines.join("\n").trim();
}

export function parseStringArrayInput(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function stringifyStringArray(values: string[]): string {
  return values.join("\n");
}
