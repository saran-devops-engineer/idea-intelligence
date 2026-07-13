import type { InterviewDepth } from "@/domain/schemas/interview";
import { DEPTH_QUESTION_LIMITS } from "@/domain/schemas/interview";
import {
  INTERVIEW_QUESTION_BANK,
  INTERVIEW_SYSTEM_PROMPT,
  JSON_REPAIR_SYSTEM_PROMPT,
} from "@/infrastructure/ai/prompts/interview-prompts";

import {
  GENERATION_SYSTEM_PROMPT,
  QUALITY_REVIEW_SYSTEM_PROMPT,
} from "@/infrastructure/ai/prompts/generation-prompts";

export type PromptId =
  | "interview_system"
  | "json_repair"
  | "interview_user_context"
  | "generation_system"
  | "quality_review_system";

export class PromptManager {
  getSystemPrompt(id: PromptId): string {
    switch (id) {
      case "interview_system":
        return INTERVIEW_SYSTEM_PROMPT;
      case "json_repair":
        return JSON_REPAIR_SYSTEM_PROMPT;
      case "generation_system":
        return GENERATION_SYSTEM_PROMPT;
      case "quality_review_system":
        return QUALITY_REVIEW_SYSTEM_PROMPT;
      default:
        return INTERVIEW_SYSTEM_PROMPT;
    }
  }

  buildInterviewUserContext(input: {
    transcript: string;
    depth: InterviewDepth;
    assistantTurns: number;
  }): string {
    const limit = DEPTH_QUESTION_LIMITS[input.depth];
    const remaining = Math.max(0, limit - input.assistantTurns);
    return [
      "Voice transcript:",
      input.transcript || "(empty)",
      "",
      `Interview depth: ${input.depth} (max ${limit} questions, ${remaining} remaining).`,
      "Ask the single most valuable next question. Return JSON only.",
    ].join("\n");
  }

  questionForSlot(slot: string): string {
    return INTERVIEW_QUESTION_BANK[slot] ?? "What else should we clarify about this idea?";
  }

  buildGenerationUserContext(input: {
    transcript: string;
    interview: Array<{ role: string; content: string }>;
    ideaTitle?: string;
    ideaSummary?: string;
  }): string {
    const interviewText = input.interview
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n");
    return [
      "Voice transcript:",
      input.transcript || "(empty)",
      "",
      "Interview:",
      interviewText || "(no interview messages)",
      "",
      input.ideaTitle ? `Draft title: ${input.ideaTitle}` : "",
      input.ideaSummary ? `Draft summary: ${input.ideaSummary}` : "",
      "",
      "Generate the full structured knowledge document as JSON.",
    ]
      .filter(Boolean)
      .join("\n");
  }
}

export const promptManager = new PromptManager();
