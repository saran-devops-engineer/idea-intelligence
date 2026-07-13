import { NextResponse } from "next/server";
import { AppError, toAppError } from "@/domain/errors/app-error";
import {
  generationApiRequestSchema,
  knowledgeDocumentSchema,
  qualityReviewSchema,
} from "@/domain/schemas";
import { AiOrchestratorService } from "@/application/ai/ai-orchestrator";
import { ContextBuilder } from "@/application/ai/context-builder";
import { createServerLlmRegistry } from "@/infrastructure/ai/server-llm-registry";
import { configService } from "@/infrastructure/config/env-config";
import { logger } from "@/infrastructure/logging/console-logger";
import { buildMockKnowledgeDocument } from "@/infrastructure/ai/providers/mock-knowledge-builder";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const parsed = generationApiRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("validation", "Invalid generation request payload.");
    }

    const payload = parsed.data;
    const secrets = configService.getServerSecrets();
    let providerId = payload.provider;
    if (providerId === "openai" && !secrets.openaiApiKey) {
      providerId = "mock";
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
        knowledgeVersions: {
          listByIdeaId: async () => [],
          getLatestVersionNumber: async () => 0,
          append: async () => undefined,
        },
      },
      logger,
      registry,
    );

    const contextBuilder = new ContextBuilder();
    const messages = contextBuilder.buildGenerationMessages({
      idea: {
        id: payload.ideaId ?? "api",
        status: "generating",
        title: payload.ideaTitle ?? "Captured idea",
        summary: payload.ideaSummary ?? "",
        categoryId: null,
        isFavorite: false,
        isPinned: false,
        isArchived: false,
        tagIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null,
        lastViewedAt: null,
      },
      transcript: {
        id: "api",
        ideaId: payload.ideaId ?? "api",
        attachmentId: null,
        rawText: payload.transcript,
        text: payload.transcript,
        editedText: null,
        language: "en",
        confidenceScore: null,
        wordCount: 0,
        durationMs: null,
        source: "mock",
        status: "completed",
        versionNumber: 1,
        errorDetails: null,
        metadata: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      conversation: {
        id: "api",
        sessionId: "api",
        ideaId: payload.ideaId ?? "api",
        messages: payload.interview.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.createdAt,
        })),
        progress: 100,
        isComplete: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      tags: [],
      category: null,
    });

    let document;
    if (providerId === "mock") {
      document = buildMockKnowledgeDocument({
        transcript: payload.transcript,
        interview: payload.interview,
        ideaTitle: payload.ideaTitle,
      });
    } else {
      const { data } = await orchestrator.execute({
        task: "generation",
        providerId,
        fallbackProviderId: "mock",
        messages,
        schema: knowledgeDocumentSchema,
        temperature: 0.35,
        ideaId: payload.ideaId,
      });
      document = data;
    }

    if (payload.runQualityReview !== false) {
      const reviewMessages = contextBuilder.buildQualityReviewMessages(document);
      try {
        const { data: review } = await orchestrator.execute({
          task: "quality_review",
          providerId: "mock",
          messages: reviewMessages,
          schema: qualityReviewSchema,
          temperature: 0.2,
          ideaId: payload.ideaId,
        });
        document = review.improvedDocument;
      } catch {
        // keep original document
      }
    }

    return NextResponse.json({ document });
  } catch (error) {
    const appError = toAppError(error, "ai");
    return NextResponse.json({ error: appError.message, code: appError.code }, { status: 500 });
  }
}

function stubRepo<T>(): T {
  return {} as T;
}
