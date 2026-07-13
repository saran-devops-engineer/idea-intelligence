import { z } from "zod";

export const PROMPT_VERSION = 2;

export const interviewDepthSchema = z.enum(["light", "standard", "deep"]);

export const interviewSlotSchema = z.enum([
  "problem",
  "audience",
  "context",
  "alternatives",
  "differentiation",
  "mvp",
  "risks",
  "success",
  "scope",
  "constraints",
  "motivation",
]);

export const interviewTurnSchema = z.object({
  done: z.boolean(),
  question: z.string().min(1),
  progress: z.number().min(0).max(100),
  rationale: z.string(),
  missingSlots: z.array(z.string()),
});

export const interviewApiRequestSchema = z.object({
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
  depth: interviewDepthSchema,
  provider: z.enum(["openai", "anthropic", "gemini", "ollama", "mock"]),
  ideaId: z.string().optional(),
  sessionId: z.string().optional(),
});

export type InterviewTurn = z.infer<typeof interviewTurnSchema>;
export type InterviewDepth = z.infer<typeof interviewDepthSchema>;
export type InterviewSlot = z.infer<typeof interviewSlotSchema>;

export const DEPTH_QUESTION_LIMITS: Record<InterviewDepth, number> = {
  light: 3,
  standard: 6,
  deep: 8,
};
