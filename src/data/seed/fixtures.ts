import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag } from "@/domain/entities/taxonomy";
import type { Category } from "@/domain/entities/taxonomy";
import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import type { IdeaScores } from "@/domain/entities/ai-analysis";
import { createEmptyKnowledgeDocument } from "@/domain/entities/knowledge-migration";
import { GENERATION_PROMPT_VERSION } from "@/domain/schemas/knowledge";

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

export const SEED_CATEGORIES: Category[] = [
  { id: "cat-product", name: "Product", slug: "product", createdAt: daysAgo(30) },
  { id: "cat-ai", name: "AI", slug: "ai", createdAt: daysAgo(30) },
  { id: "cat-business", name: "Business", slug: "business", createdAt: daysAgo(30) },
  { id: "cat-habit", name: "Habits", slug: "habits", createdAt: daysAgo(30) },
];

export const SEED_TAGS: Tag[] = [
  { id: "tag-productivity", name: "productivity", createdAt: daysAgo(20) },
  { id: "tag-ai", name: "ai", createdAt: daysAgo(20) },
  { id: "tag-habit", name: "habit", createdAt: daysAgo(20) },
  { id: "tag-technical", name: "technical", createdAt: daysAgo(20) },
  { id: "tag-business", name: "business", createdAt: daysAgo(20) },
];

export const SEED_IDEAS: Idea[] = [
  {
    id: "idea-1",
    status: "complete",
    title: "Contextual Task Overlay",
    summary: "Surface reminders as a translucent overlay while you work.",
    categoryId: "cat-product",
    isFavorite: true,
    isPinned: true,
    isArchived: false,
    tagIds: ["tag-productivity"],
    createdAt: daysAgo(3),
    updatedAt: hoursAgo(2),
    completedAt: daysAgo(2),
    lastViewedAt: hoursAgo(1),
  },
  {
    id: "idea-2",
    status: "complete",
    title: "Voice-to-Knowledge PWA",
    summary: "Turn spontaneous recordings into structured idea documents.",
    categoryId: "cat-ai",
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    tagIds: ["tag-ai"],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
    completedAt: daysAgo(1),
    lastViewedAt: null,
  },
  {
    id: "idea-3",
    status: "interviewing",
    title: "Weekly Idea Review Ritual",
    summary: "Sunday digest of captured ideas with scores and next steps.",
    categoryId: "cat-habit",
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    tagIds: ["tag-habit"],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(3),
    completedAt: null,
    lastViewedAt: null,
  },
  {
    id: "idea-4",
    status: "complete",
    title: "Local-First Semantic Search",
    summary: "Embeddings cached in IndexedDB for offline retrieval.",
    categoryId: "cat-ai",
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    tagIds: ["tag-technical"],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(7),
    completedAt: daysAgo(7),
    lastViewedAt: null,
  },
  {
    id: "idea-5",
    status: "draft",
    title: "Indie SaaS Pricing Calculator",
    summary: "Quick model for MRR vs effort on micro-SaaS ideas.",
    categoryId: "cat-business",
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    tagIds: ["tag-business"],
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(4),
    completedAt: null,
    lastViewedAt: null,
  },
];

const baseKnowledgeDocument = (
  title: string,
  overrides: Partial<KnowledgeDocument> = {},
): KnowledgeDocument => ({
  ...createEmptyKnowledgeDocument(title),
  promptVersion: String(GENERATION_PROMPT_VERSION),
  ...overrides,
});

const baseScores = (overrides: Partial<IdeaScores>): IdeaScores => ({
  novelty: 7,
  technicalComplexity: 6,
  personalValue: 8,
  businessPotential: 6,
  impact: 7,
  timeRequired: 5,
  marketPotential: 6,
  feasibility: 7,
  explanations: {
    novelty: "Moderately novel approach.",
    technicalComplexity: "Achievable with existing stack.",
    personalValue: "High personal utility.",
    businessPotential: "Niche but viable.",
    impact: "Meaningful workflow improvement.",
    timeRequired: "Weeks, not months.",
    marketPotential: "Growing segment.",
    feasibility: "Strong MVP path.",
  },
  ...overrides,
});

export const SEED_ANALYSES: AIAnalysis[] = [
  {
    id: "analysis-1",
    ideaId: "idea-1",
    document: baseKnowledgeDocument("Contextual Task Overlay", {
      title: "Contextual Task Overlay",
      oneLineSummary: "Surface reminders as a translucent overlay while you work.",
      category: "Product",
      tags: ["productivity"],
      proposedSolution: "Ambient overlay with priority-ranked reminders.",
      problemStatement: "Reminders get lost in notification noise while deep work.",
      whyItMatters: "Context switching destroys focus when checking separate apps.",
      confidenceScore: 7.2,
      completenessScore: 7.5,
    }),
    scores: baseScores({ novelty: 7.2, feasibility: 7.8, personalValue: 8.1 }),
    embedding: null,
    modelProvider: "mock",
    promptVersion: "seed-v1",
    createdAt: daysAgo(2),
  },
  {
    id: "analysis-2",
    ideaId: "idea-2",
    document: baseKnowledgeDocument("Voice-to-Knowledge PWA", {
      title: "Voice-to-Knowledge PWA",
      oneLineSummary: "Turn spontaneous recordings into structured idea documents.",
      category: "AI",
      tags: ["ai", "voice"],
      proposedSolution: "PWA pipeline from voice to structured knowledge.",
      coreWorkflow: "Record → transcribe → interview → structured document.",
      confidenceScore: 7.8,
      completenessScore: 8,
    }),
    scores: baseScores({ novelty: 8, businessPotential: 7.5, impact: 8.2 }),
    embedding: null,
    modelProvider: "mock",
    promptVersion: "seed-v1",
    createdAt: daysAgo(1),
  },
  {
    id: "analysis-4",
    ideaId: "idea-4",
    document: baseKnowledgeDocument("Local-First Semantic Search", {
      title: "Local-First Semantic Search",
      oneLineSummary: "Embeddings cached in IndexedDB for offline retrieval.",
      category: "AI",
      tags: ["technical", "ai"],
      proposedSolution: "Hybrid Fuse + embedding search offline.",
      suggestedArchitecture: "IndexedDB vector cache with background sync.",
      confidenceScore: 8.1,
      completenessScore: 8.3,
    }),
    scores: baseScores({ novelty: 8.5, technicalComplexity: 7, feasibility: 7.2 }),
    embedding: null,
    modelProvider: "mock",
    promptVersion: "seed-v1",
    createdAt: daysAgo(7),
  },
];

export const SEED_TRANSCRIPTS: Transcript[] = [
  {
    id: "transcript-1",
    ideaId: "idea-1",
    attachmentId: null,
    rawText: "uh so like reminders that float on screen while working",
    text: "Reminders that float on screen while working.",
    editedText: null,
    language: "en",
    confidenceScore: 0.92,
    wordCount: 9,
    durationMs: null,
    source: "mock",
    status: "completed",
    versionNumber: 1,
    errorDetails: null,
    metadata: null,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: "transcript-2",
    ideaId: "idea-2",
    attachmentId: null,
    rawText: "voice notes app that structures ideas with ai interview",
    text: "Voice notes app that structures ideas with an AI interview.",
    editedText: null,
    language: "en",
    confidenceScore: 0.88,
    wordCount: 11,
    durationMs: null,
    source: "mock",
    status: "completed",
    versionNumber: 1,
    errorDetails: null,
    metadata: null,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
];

export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-3",
    sessionId: "conv-3",
    ideaId: "idea-3",
    messages: [
      {
        id: "msg-1",
        role: "assistant",
        content: "What outcome do you want from a weekly review ritual?",
        createdAt: daysAgo(3),
      },
      {
        id: "msg-2",
        role: "user",
        content: "A short digest with scores and one next step per idea.",
        createdAt: daysAgo(3),
      },
    ],
    progress: 40,
    isComplete: false,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
];

export const SEED_SUGGESTED_ACTIONS = [
  "Record a walk-and-think session",
  "Review ideas from this week",
  "Export a JSON backup",
] as const;
