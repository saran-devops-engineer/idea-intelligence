import { NextResponse } from "next/server";
import { AppError, toAppError } from "@/domain/errors/app-error";
import { interviewApiRequestSchema, interviewTurnSchema } from "@/domain/schemas";
import { AiOrchestratorService } from "@/application/ai/ai-orchestrator";
import { promptManager } from "@/infrastructure/ai/prompts/prompt-manager";
import { createServerLlmRegistry } from "@/infrastructure/ai/server-llm-registry";
import { configService } from "@/infrastructure/config/env-config";
import { logger } from "@/infrastructure/logging/console-logger";
import type { ChatMessage } from "@/domain/ports/ai-providers-llm";
import { DEPTH_QUESTION_LIMITS } from "@/domain/schemas/interview";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const parsed = interviewApiRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("validation", "Invalid interview request payload.");
    }

    const payload = parsed.data;
    const secrets = configService.getServerSecrets();
    let providerId = payload.provider;
    if (providerId === "openai" && !secrets.openaiApiKey) {
      providerId = "mock";
    }

    const assistantTurns = payload.interview.filter((m) => m.role === "assistant").length;
    const messages: ChatMessage[] = [
      { role: "system", content: promptManager.getSystemPrompt("interview_system") },
      {
        role: "user",
        content: promptManager.buildInterviewUserContext({
          transcript: payload.transcript,
          depth: payload.depth,
          assistantTurns,
        }),
      },
    ];

    for (const message of payload.interview) {
      messages.push({
        role: message.role,
        content: message.content,
      });
    }

    const registry = createServerLlmRegistry();
    const orchestrator = new AiOrchestratorService(
      {
        ideas: stubRepo(),
        conversations: stubRepo(),
        transcripts: stubRepo(),
        transcriptionQueue: stubRepo(),
        transcriptVersions: stubRepo(),
        analyses: stubRepo(),
        tags: stubRepo(),
        categories: stubRepo(),
        settings: stubRepo(),
        versions: stubRepo(),
        attachments: stubRepo(),
        aiLogs: {
          append: async () => undefined,
          listByIdeaId: async () => [],
          listBySessionId: async () => [],
        },
      },
      logger,
      registry,
    );

    const { data, telemetry } = await orchestrator.execute({
      task: "interview_turn",
      providerId,
      fallbackProviderId: "mock",
      messages,
      schema: interviewTurnSchema,
      temperature: 0.4,
      ideaId: payload.ideaId,
      sessionId: payload.sessionId,
    });

    const limit = DEPTH_QUESTION_LIMITS[payload.depth];
    if (assistantTurns >= limit) {
      data.done = true;
      data.progress = 100;
      data.question = "";
    }

    return NextResponse.json({
      ...data,
      telemetry,
    });
  } catch (error) {
    const appError = toAppError(error, "ai");
    const status = statusFor(appError.code);
    return NextResponse.json({ error: appError.message, code: appError.code }, { status });
  }
}

function statusFor(code: AppError["code"]): number {
  switch (code) {
    case "validation":
      return 400;
    case "invalid_api_key":
      return 401;
    case "rate_limit":
      return 429;
    case "timeout":
      return 408;
    case "provider_unavailable":
      return 503;
    case "network":
      return 502;
    default:
      return 500;
  }
}

function stubRepo<T>(): T {
  return {} as T;
}
