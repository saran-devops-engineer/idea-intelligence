import { z } from "zod";

export const ideaScoresSchema = z.object({
  novelty: z.number().min(0).max(10),
  difficulty: z.number().min(0).max(10),
  impact: z.number().min(0).max(10),
  revenuePotential: z.number().min(0).max(10),
  personalValue: z.number().min(0).max(10),
  marketSize: z.number().min(0).max(10),
  timeRequired: z.number().min(0).max(10),
  overall: z.number().min(0).max(10),
  explanations: z.object({
    novelty: z.string(),
    difficulty: z.string(),
    impact: z.string(),
    revenuePotential: z.string(),
    personalValue: z.string(),
    marketSize: z.string(),
    timeRequired: z.string(),
    overall: z.string(),
  }),
});

export const ideaDocumentSchema = z.object({
  title: z.string().min(1),
  oneLineSummary: z.string().min(1),
  problemStatement: z.string().min(1),
  currentSolutions: z.string(),
  whyCurrentSolutionsFail: z.string(),
  targetUsers: z.string(),
  useCases: z.array(z.string()),
  proposedSolution: z.string().min(1),
  uniqueValue: z.string(),
  mvp: z.string(),
  architecture: z.string(),
  technicalChallenges: z.array(z.string()),
  risks: z.array(z.string()),
  competitors: z.array(z.string()),
  estimatedBuildTime: z.string(),
  estimatedDifficulty: z.string(),
  futureRoadmap: z.array(z.string()),
  businessPotential: z.string(),
  keywords: z.array(z.string()),
  tags: z.array(z.string()),
  actionItems: z.array(z.string()),
  nextStep: z.string(),
  openQuestions: z.array(z.string()),
  confidenceScore: z.number().min(0).max(100),
  scores: ideaScoresSchema,
});

export const interviewTurnSchema = z.object({
  done: z.boolean(),
  question: z.string().optional(),
  progress: z.number().min(0).max(100),
  rationale: z.string().optional(),
});

export const exportBundleSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  ideas: z.array(z.any()),
  settings: z.any().optional(),
});

export type ExportBundle = z.infer<typeof exportBundleSchema>;
