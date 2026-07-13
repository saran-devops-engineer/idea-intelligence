import { z } from "zod";
import { knowledgeDocumentSchema } from "@/domain/schemas/knowledge";

export const isoDateSchema = z.string().datetime({ offset: true });

export const ideaStatusSchema = z.enum([
  "draft",
  "recording",
  "transcribing",
  "interviewing",
  "generating",
  "complete",
]);

export const themeModeSchema = z.enum(["system", "light", "dark"]);

export const llmProviderIdSchema = z.enum(["openai", "anthropic", "gemini", "ollama", "mock"]);

export const speechProviderIdSchema = z.enum([
  "browser",
  "openai-whisper",
  "local-whisper",
  "gemini",
  "mock",
]);

export const transcriptStatusSchema = z.enum([
  "draft",
  "pending",
  "processing",
  "completed",
  "failed",
  "final",
]);

export const transcriptionSourceSchema = z.enum([
  "whisper",
  "browser",
  "mock",
  "manual",
  "gemini",
  "local-whisper",
]);

export const transcriptionJobStatusSchema = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
  "retry",
  "cancelled",
]);

export const transcriptVersionChangeTypeSchema = z.enum([
  "stt",
  "normalize",
  "edit",
  "retranscribe",
]);

export const conversationRoleSchema = z.enum(["assistant", "user", "system"]);

export const versionChangeTypeSchema = z.enum(["edit", "ai_generate", "import", "restore"]);

export const exportPreferencesSchema = z.object({
  format: z.literal("json"),
  includeAttachments: z.boolean(),
  includeEmbeddings: z.boolean(),
});

export const ideaDocumentDraftSchema = knowledgeDocumentSchema;

const scoreKeySchema = z.enum([
  "novelty",
  "technicalComplexity",
  "personalValue",
  "businessPotential",
  "impact",
  "timeRequired",
  "marketPotential",
  "feasibility",
]);

export const ideaScoresSchema = z.object({
  novelty: z.number().min(0).max(10),
  technicalComplexity: z.number().min(0).max(10),
  personalValue: z.number().min(0).max(10),
  businessPotential: z.number().min(0).max(10),
  impact: z.number().min(0).max(10),
  timeRequired: z.number().min(0).max(10),
  marketPotential: z.number().min(0).max(10),
  feasibility: z.number().min(0).max(10),
  explanations: z.record(scoreKeySchema, z.string()),
});

export const ideaSchema = z.object({
  id: z.string().min(1),
  status: ideaStatusSchema,
  title: z.string().min(1),
  summary: z.string(),
  categoryId: z.string().nullable(),
  isFavorite: z.boolean(),
  isPinned: z.boolean(),
  isArchived: z.boolean(),
  tagIds: z.array(z.string()),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
  completedAt: isoDateSchema.nullable(),
  lastViewedAt: isoDateSchema.nullable(),
});

export const conversationMessageSchema = z.object({
  id: z.string().min(1),
  role: conversationRoleSchema,
  content: z.string(),
  createdAt: isoDateSchema,
});

export const conversationSchema = z.object({
  id: z.string().min(1),
  sessionId: z.string().min(1),
  ideaId: z.string().min(1),
  messages: z.array(conversationMessageSchema),
  progress: z.number().min(0).max(100),
  isComplete: z.boolean(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

export const transcriptSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  attachmentId: z.string().nullable(),
  rawText: z.string(),
  text: z.string(),
  editedText: z.string().nullable(),
  language: z.string().nullable(),
  confidenceScore: z.number().min(0).max(1).nullable(),
  wordCount: z.number().int().nonnegative(),
  durationMs: z.number().nonnegative().nullable(),
  source: transcriptionSourceSchema,
  status: transcriptStatusSchema,
  versionNumber: z.number().int().positive(),
  errorDetails: z.string().nullable(),
  metadata: z.record(z.unknown()).nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

export const transcriptionJobSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  attachmentId: z.string().min(1),
  providerId: speechProviderIdSchema,
  language: z.string().nullable(),
  status: transcriptionJobStatusSchema,
  attempts: z.number().int().nonnegative(),
  maxAttempts: z.number().int().positive(),
  lastError: z.string().nullable(),
  transcriptId: z.string().nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

export const transcriptVersionSchema = z.object({
  id: z.string().min(1),
  transcriptId: z.string().min(1),
  ideaId: z.string().min(1),
  versionNumber: z.number().int().positive(),
  rawText: z.string(),
  text: z.string(),
  editedText: z.string().nullable(),
  changeType: transcriptVersionChangeTypeSchema,
  createdAt: isoDateSchema,
});

export const aiAnalysisSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  document: ideaDocumentDraftSchema,
  scores: ideaScoresSchema,
  embedding: z.array(z.number()).nullable(),
  modelProvider: z.string(),
  promptVersion: z.string(),
  createdAt: isoDateSchema,
});

export const tagSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  createdAt: isoDateSchema,
});

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  createdAt: isoDateSchema,
});

export const appSettingsSchema = z.object({
  theme: themeModeSchema,
  llmProvider: llmProviderIdSchema,
  speechProvider: speechProviderIdSchema,
  language: z.string().min(2),
  offlineMode: z.boolean(),
  interviewDepth: z.enum(["light", "standard", "deep"]),
  exportPreferences: exportPreferencesSchema,
});

export const aiInteractionLogSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().nullable(),
  sessionId: z.string().nullable(),
  task: z.enum([
    "interview_turn",
    "json_repair",
    "generation",
    "quality_review",
    "search_assist",
    "embedding",
  ]),
  providerId: llmProviderIdSchema,
  model: z.string().min(1),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  estimatedCostUsd: z.number().nonnegative(),
  latencyMs: z.number().nonnegative(),
  retries: z.number().int().nonnegative(),
  success: z.boolean(),
  errorCode: z.string().nullable(),
  createdAt: isoDateSchema,
});

export const versionHistorySchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  versionNumber: z.number().int().positive(),
  changeType: versionChangeTypeSchema,
  label: z.string().min(1),
  snapshotJson: z.string().min(1),
  createdAt: isoDateSchema,
});

export const attachmentMetaSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().nullable(),
  kind: z.enum(["audio", "image", "file"]),
  mimeType: z.string(),
  byteLength: z.number().nonnegative(),
  fileName: z.string().min(1),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

export const audioAttachmentMetaSchema = attachmentMetaSchema.extend({
  kind: z.literal("audio"),
  durationMs: z.number().nonnegative(),
  sampleRate: z.number().nullable(),
  recordingStatus: z.enum([
    "recording",
    "paused",
    "stopped",
    "saving",
    "saved",
    "cancelled",
    "error",
  ]),
  language: z.string().nullable(),
  sourceDevice: z.string().nullable(),
});

export type IdeaInput = z.infer<typeof ideaSchema>;
export type ConversationInput = z.infer<typeof conversationSchema>;
export type TranscriptInput = z.infer<typeof transcriptSchema>;
export type TranscriptionJobInput = z.infer<typeof transcriptionJobSchema>;
export type TranscriptVersionInput = z.infer<typeof transcriptVersionSchema>;
export type AIAnalysisInput = z.infer<typeof aiAnalysisSchema>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;
