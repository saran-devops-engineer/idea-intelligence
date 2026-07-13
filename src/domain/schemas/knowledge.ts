import { z } from "zod";
import { PROMPT_VERSION } from "@/domain/schemas/interview";

export const knowledgePrioritySchema = z.enum(["low", "medium", "high"]);

export const knowledgeDocumentSchema = z.object({
  title: z.string().min(1),
  oneLineSummary: z.string().min(1),
  category: z.string().nullable(),
  tags: z.array(z.string()),

  problemStatement: z.string(),
  whyItMatters: z.string(),
  currentSolutions: z.string(),
  limitationsOfExistingSolutions: z.string(),

  targetAudience: z.string(),
  userPersonas: z.array(z.string()),
  primaryBeneficiaries: z.array(z.string()),

  proposedSolution: z.string(),
  uniqueValueProposition: z.string(),
  coreWorkflow: z.string(),
  benefits: z.array(z.string()),

  suggestedArchitecture: z.string(),
  technicalChallenges: z.array(z.string()),
  dependencies: z.array(z.string()),
  risks: z.array(z.string()),
  scalabilityConsiderations: z.string(),

  mvpScope: z.string(),
  futureRoadmap: z.array(z.string()),
  competitiveAdvantages: z.array(z.string()),
  successMetrics: z.array(z.string()),

  nextActions: z.array(z.string()),
  milestones: z.array(z.string()),
  estimatedEffort: z.string(),
  priority: knowledgePrioritySchema,

  confidenceScore: z.number().min(0).max(10),
  completenessScore: z.number().min(0).max(10),
  missingInformation: z.array(z.string()),
  followUpRecommendations: z.array(z.string()),
  openQuestions: z.array(z.string()),

  sourceRecordingId: z.string().nullable(),
  conversationId: z.string().nullable(),
  versionNumber: z.number().int().positive(),
  promptVersion: z.string().min(1),
});

export const knowledgeVersionChangeTypeSchema = z.enum([
  "ai_generate",
  "manual_edit",
  "section_regenerate",
  "quality_review",
  "restore",
]);

export const knowledgeVersionSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  analysisId: z.string().min(1),
  versionNumber: z.number().int().positive(),
  changeType: knowledgeVersionChangeTypeSchema,
  label: z.string().min(1),
  document: knowledgeDocumentSchema,
  createdAt: z.string().datetime({ offset: true }),
});

export const qualityReviewSchema = z.object({
  consistencyIssues: z.array(z.string()),
  missingSections: z.array(z.string()),
  contradictions: z.array(z.string()),
  weakReasoning: z.array(z.string()),
  ambiguity: z.array(z.string()),
  improvedDocument: knowledgeDocumentSchema,
  reviewNotes: z.string(),
});

export const generationApiRequestSchema = z.object({
  transcript: z.string().max(20_000),
  interview: z
    .array(
      z.object({
        id: z.string().min(1),
        role: z.enum(["assistant", "user", "system"]),
        content: z.string().max(4_000),
        createdAt: z.string().datetime({ offset: true }),
      }),
    )
    .max(40),
  ideaTitle: z.string().optional(),
  ideaSummary: z.string().optional(),
  provider: z.enum(["openai", "anthropic", "gemini", "ollama", "mock"]),
  ideaId: z.string().optional(),
  runQualityReview: z.boolean().optional(),
});

export const GENERATION_PROMPT_VERSION = PROMPT_VERSION;

export type KnowledgeDocumentInput = z.infer<typeof knowledgeDocumentSchema>;
export type KnowledgeVersionInput = z.infer<typeof knowledgeVersionSchema>;
export type QualityReview = z.infer<typeof qualityReviewSchema>;
