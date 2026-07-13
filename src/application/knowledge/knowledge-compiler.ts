import { nanoid } from "nanoid";
import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { IdeaScores } from "@/domain/entities/ai-analysis";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { IdeaId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";
import {
  GENERATION_PROMPT_VERSION,
  knowledgeDocumentSchema,
  qualityReviewSchema,
} from "@/domain/schemas";
import { AiOrchestratorService } from "@/application/ai/ai-orchestrator";
import { ContextBuilder } from "@/application/ai/context-builder";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { AnalysisStorageService } from "@/application/services/entity-storage-services";
import { nowIso, parseEntity } from "@/application/services/storage-utils";
import { generateViaApi } from "@/infrastructure/ai/client-generation-client";
import { requiresServerLlmProxy } from "@/infrastructure/ai/server-llm-registry";

export interface CompileKnowledgeOptions {
  regenerate?: boolean;
  runQualityReview?: boolean;
}

export interface CompileKnowledgeResult {
  analysis: AIAnalysis;
  document: KnowledgeDocument;
  versionNumber: number;
}

/**
 * Knowledge Compiler — transforms interview context into versioned structured knowledge.
 */
export class KnowledgeCompiler {
  private readonly orchestrator: AiOrchestratorService;
  private readonly contextBuilder = new ContextBuilder();
  private readonly ideas: IdeaStorageService;
  private readonly analyses: AnalysisStorageService;

  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
    providers: ProviderRegistry,
  ) {
    this.orchestrator = new AiOrchestratorService(storage, logger, providers);
    this.ideas = new IdeaStorageService(storage, logger);
    this.analyses = new AnalysisStorageService(storage, logger);
  }

  async compile(
    ideaId: IdeaId,
    options: CompileKnowledgeOptions = {},
  ): Promise<CompileKnowledgeResult> {
    const bundle = await this.loadBundle(ideaId);
    this.assertReady(bundle);

    const idea = bundle.idea!;
    await this.ideas.save({ ...idea, status: "generating" });

    const providerId = bundle.settings.offlineMode ? "mock" : bundle.settings.llmProvider;
    const messages = this.contextBuilder.buildGenerationMessages({
      idea,
      transcript: bundle.transcript,
      conversation: bundle.conversation,
      tags: bundle.tags,
      category: bundle.category,
    });

    let document: KnowledgeDocument;
    if (providerId !== "mock" && requiresServerLlmProxy(providerId)) {
      const apiDoc = await generateViaApi({
        transcript: bundle.transcript!.text ?? bundle.transcript!.rawText,
        interview: bundle.conversation!.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.createdAt,
        })),
        ideaTitle: idea.title,
        ideaSummary: idea.summary,
        provider: providerId,
        ideaId,
        runQualityReview: options.runQualityReview ?? true,
      });
      document = parseEntity(knowledgeDocumentSchema, apiDoc, "KnowledgeDocument");
    } else {
      const { data } = await this.orchestrator.execute({
        task: "generation",
        providerId: "mock",
        fallbackProviderId: "mock",
        messages,
        schema: knowledgeDocumentSchema,
        temperature: 0.35,
        ideaId,
        sessionId: bundle.conversation?.sessionId,
      });
      document = data;
    }

    document = await this.applyMetadata(document, bundle);

    if (options.runQualityReview !== false) {
      document = await this.runQualityReview(
        document,
        providerId,
        ideaId,
        bundle.conversation?.sessionId,
      );
    }

    const versionNumber = await this.nextVersionNumber(ideaId, options.regenerate);
    document = { ...document, versionNumber, promptVersion: String(GENERATION_PROMPT_VERSION) };

    const analysis = await this.persistAnalysis(
      ideaId,
      document,
      providerId,
      bundle.existingAnalysis,
    );
    await this.appendKnowledgeVersion(
      ideaId,
      analysis,
      document,
      versionNumber,
      options.regenerate ? "ai_generate" : "ai_generate",
      options.regenerate ? "AI regeneration" : "AI generation",
    );
    await this.syncIdeaFromDocument(idea, document);

    this.logger.info("knowledge.compiled", { ideaId, versionNumber });
    return { analysis, document, versionNumber };
  }

  async saveManualEdits(
    ideaId: IdeaId,
    document: KnowledgeDocument,
  ): Promise<CompileKnowledgeResult> {
    const existing = await this.storage.analyses.getByIdeaId(ideaId);
    if (!existing) throw new AppError("not_found", "No knowledge document to edit.");

    const versionNumber = (await this.storage.knowledgeVersions.getLatestVersionNumber(ideaId)) + 1;
    const updatedDoc = parseEntity(
      knowledgeDocumentSchema,
      { ...document, versionNumber },
      "KnowledgeDocument",
    );

    const analysis: AIAnalysis = {
      ...existing,
      document: updatedDoc,
      createdAt: existing.createdAt,
    };
    await this.analyses.save(analysis);
    await this.appendKnowledgeVersion(
      ideaId,
      analysis,
      updatedDoc,
      versionNumber,
      "manual_edit",
      "Manual edit",
    );

    const idea = await this.ideas.getById(ideaId);
    if (idea) await this.syncIdeaFromDocument(idea, updatedDoc, false);

    return { analysis, document: updatedDoc, versionNumber };
  }

  listVersions(ideaId: IdeaId) {
    return this.storage.knowledgeVersions.listByIdeaId(ideaId);
  }

  private async runQualityReview(
    document: KnowledgeDocument,
    providerId: string,
    ideaId: IdeaId,
    sessionId?: string,
  ): Promise<KnowledgeDocument> {
    const messages = this.contextBuilder.buildQualityReviewMessages(document);
    try {
      const { data } = await this.orchestrator.execute({
        task: "quality_review",
        providerId: providerId === "mock" ? "mock" : "mock",
        messages,
        schema: qualityReviewSchema,
        temperature: 0.2,
        ideaId,
        sessionId,
      });
      return data.improvedDocument;
    } catch {
      return document;
    }
  }

  private async applyMetadata(
    document: KnowledgeDocument,
    bundle: Awaited<ReturnType<typeof this.loadBundle>>,
  ): Promise<KnowledgeDocument> {
    return {
      ...document,
      sourceRecordingId: bundle.transcript?.attachmentId ?? null,
      conversationId: bundle.conversation?.id ?? null,
      category: bundle.category?.name ?? document.category,
      tags: document.tags.length ? document.tags : bundle.tags.map((t) => t.name),
    };
  }

  private async persistAnalysis(
    ideaId: IdeaId,
    document: KnowledgeDocument,
    providerId: string,
    existing?: AIAnalysis | null,
  ): Promise<AIAnalysis> {
    const scores = buildPlaceholderScores(document);
    const analysis: AIAnalysis = {
      id: existing?.id ?? nanoid(),
      ideaId,
      document,
      scores,
      embedding: null,
      modelProvider: providerId,
      promptVersion: String(GENERATION_PROMPT_VERSION),
      createdAt: existing?.createdAt ?? nowIso(),
    };
    return this.analyses.save(analysis);
  }

  private async appendKnowledgeVersion(
    ideaId: IdeaId,
    analysis: AIAnalysis,
    document: KnowledgeDocument,
    versionNumber: number,
    changeType: "ai_generate" | "manual_edit",
    label = "AI generation",
  ): Promise<void> {
    await this.storage.knowledgeVersions.append({
      id: nanoid(),
      ideaId,
      analysisId: analysis.id,
      versionNumber,
      changeType,
      label,
      document,
      createdAt: nowIso(),
    });
    const idea = await this.ideas.getById(ideaId);
    if (idea) {
      await this.ideas.snapshotVersion(
        idea,
        label,
        changeType === "manual_edit" ? "edit" : "ai_generate",
      );
    }
  }

  private async syncIdeaFromDocument(
    idea: import("@/domain/entities/idea").Idea,
    document: KnowledgeDocument,
    markComplete = true,
  ): Promise<void> {
    await this.ideas.save({
      ...idea,
      title: document.title || idea.title,
      summary: document.oneLineSummary || idea.summary,
      status: markComplete ? "complete" : idea.status,
      completedAt: markComplete ? nowIso() : idea.completedAt,
    });
  }

  private async nextVersionNumber(ideaId: IdeaId, regenerate?: boolean): Promise<number> {
    const latest = await this.storage.knowledgeVersions.getLatestVersionNumber(ideaId);
    return regenerate ? latest + 1 : Math.max(latest, 1);
  }

  private assertReady(bundle: Awaited<ReturnType<typeof this.loadBundle>>): void {
    if (!bundle.idea) throw new AppError("not_found", "Idea not found.");
    if (!bundle.transcript?.text && !bundle.transcript?.rawText) {
      throw new AppError("empty_transcript", "Transcript required before generating knowledge.");
    }
    if (!bundle.conversation?.isComplete) {
      throw new AppError("validation", "Complete the interview before generating knowledge.");
    }
  }

  private async loadBundle(ideaId: IdeaId) {
    const [idea, transcript, conversation, settings, existingAnalysis] = await Promise.all([
      this.ideas.getById(ideaId),
      this.storage.transcripts.getByIdeaId(ideaId),
      this.storage.conversations.getByIdeaId(ideaId),
      this.storage.settings.get(),
      this.storage.analyses.getByIdeaId(ideaId),
    ]);

    const tags = idea?.tagIds.length ? await this.storage.tags.getByIds(idea.tagIds) : [];
    const category = idea?.categoryId
      ? await this.storage.categories.getById(idea.categoryId)
      : null;

    return {
      idea,
      transcript,
      conversation,
      settings,
      tags,
      category: category ?? null,
      existingAnalysis,
    };
  }
}

function buildPlaceholderScores(document: KnowledgeDocument): IdeaScores {
  const c = document.confidenceScore;
  return {
    novelty: Math.min(10, c),
    technicalComplexity: 5,
    personalValue: Math.min(10, c + 0.5),
    businessPotential: Math.min(10, document.completenessScore),
    impact: Math.min(10, c),
    timeRequired: 5,
    marketPotential: Math.min(10, document.completenessScore - 0.5),
    feasibility: Math.min(10, document.completenessScore),
    explanations: {
      novelty: "Derived from generation confidence.",
      technicalComplexity: "Placeholder until Phase 8 scoring engine.",
      personalValue: "Based on interview depth.",
      businessPotential: "Based on document completeness.",
      impact: "Based on problem clarity.",
      timeRequired: "Estimated from MVP scope.",
      marketPotential: "Based on audience definition.",
      feasibility: "Based on completeness score.",
    },
  };
}
