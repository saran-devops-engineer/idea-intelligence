import type { z } from "zod";
import { AppError } from "@/domain/errors/app-error";
import { interviewTurnSchema } from "@/domain/schemas";

export function parseJsonPayload<T>(raw: string, schema: z.ZodType<T>): T {
  const trimmed = stripCodeFence(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (error) {
    throw new AppError("ai", "AI returned invalid JSON.", error);
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new AppError(
      "validation",
      `AI response failed schema validation: ${result.error.issues.map((i) => i.message).join("; ")}`,
      result.error,
    );
  }
  return result.data;
}

export function validateInterviewTurn(raw: string) {
  return parseJsonPayload(raw, interviewTurnSchema);
}

function stripCodeFence(raw: string): string {
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fence?.[1] ?? raw).trim();
}
