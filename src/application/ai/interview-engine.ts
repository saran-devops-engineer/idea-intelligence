import type { InterviewTurn } from "@/domain/schemas/interview";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { IdeaId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";
import { interviewTurnSchema } from "@/domain/schemas";
import { AiOrchestratorService } from "@/application/ai/ai-orchestrator";
import { ContextBuilder } from "@/application/ai/context-builder";
import { ConversationManager } from "@/application/ai/conversation-manager";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { sessionMemory } from "@/application/ai/session-memory";

export class InterviewEngine {
  private readonly orchestrator: AiOrchestratorService;
  private readonly contextBuilder = new ContextBuilder();
  private readonly conversations: ConversationManager;
  private readonly ideas: IdeaStorageService;

  constructor(storage: StorageUnitOfWork, logger: Logger, providers: ProviderRegistry) {
    this.orchestrator = new AiOrchestratorService(storage, logger, providers);
    this.conversations = new ConversationManager(storage, logger);
    this.ideas = new IdeaStorageService(storage, logger);
    this.storage = storage;
  }

  private readonly storage: StorageUnitOfWork;

  async generateNextTurn(ideaId: IdeaId): Promise<{
    turn: InterviewTurn;
    conversationId: string;
    sessionId: string;
  }> {
    const bundle = await this.loadContextBundle(ideaId);
    const conversation = await this.conversations.ensureSession(ideaId);

    if (conversation.isComplete) {
      throw new AppError("validation", "Interview is already complete.");
    }

    const messages = this.contextBuilder.buildInterviewMessages({
      ...bundle,
      conversation,
    });

    const providerId = bundle.settings.offlineMode ? "mock" : bundle.settings.llmProvider;

    const { data: turn } = await this.orchestrator.execute({
      task: "interview_turn",
      providerId,
      fallbackProviderId: "mock",
      messages,
      schema: interviewTurnSchema,
      temperature: 0.4,
      ideaId,
      sessionId: conversation.sessionId,
    });

    let updated = conversation;
    if (!turn.done && turn.question) {
      updated = await this.conversations.appendMessage(conversation, "assistant", turn.question);
    }
    updated = await this.conversations.updateProgress(updated, turn.progress, turn.done);

    sessionMemory.set(conversation.sessionId, "lastTurn", turn);
    sessionMemory.set(conversation.sessionId, "missingSlots", turn.missingSlots);

    if (turn.done) {
      const idea = await this.ideas.getById(ideaId);
      if (idea) {
        await this.ideas.save({
          ...idea,
          status: "interviewing",
          summary: idea.summary || "Interview complete — ready for structuring.",
        });
      }
    } else {
      const idea = await this.ideas.getById(ideaId);
      if (idea && idea.status !== "interviewing") {
        await this.ideas.save({ ...idea, status: "interviewing" });
      }
    }

    return {
      turn,
      conversationId: updated.id,
      sessionId: updated.sessionId,
    };
  }

  async submitAnswer(
    ideaId: IdeaId,
    answer: string,
  ): Promise<{
    turn: InterviewTurn;
    conversationId: string;
  }> {
    const trimmed = answer.trim();
    if (!trimmed) throw new AppError("validation", "Answer cannot be empty.");

    const conversation = await this.conversations.getByIdeaId(ideaId);
    if (!conversation) throw new AppError("not_found", "Interview session not found.");
    if (conversation.isComplete) throw new AppError("validation", "Interview is already complete.");

    await this.conversations.appendMessage(conversation, "user", trimmed);
    const next = await this.generateNextTurn(ideaId);
    return { turn: next.turn, conversationId: next.conversationId };
  }

  async startInterview(ideaId: IdeaId) {
    const transcript = await this.storage.transcripts.getByIdeaId(ideaId);
    if (!transcript?.text && !transcript?.rawText) {
      throw new AppError(
        "empty_transcript",
        "A transcript is required before starting the interview.",
      );
    }

    const idea = await this.ideas.getById(ideaId);
    if (!idea) throw new AppError("not_found", "Idea not found.");

    const existing = await this.conversations.getByIdeaId(ideaId);
    if (existing && existing.messages.length > 0) {
      const lastAssistant = [...existing.messages].reverse().find((m) => m.role === "assistant");
      return {
        turn: {
          done: existing.isComplete,
          question: existing.isComplete ? "" : (lastAssistant?.content ?? ""),
          progress: existing.progress,
          rationale: existing.isComplete ? "Interview already complete." : "Resuming session.",
          missingSlots: [],
        },
        conversationId: existing.id,
        sessionId: existing.sessionId,
      };
    }

    await this.ideas.save({ ...idea, status: "interviewing" });
    return this.generateNextTurn(ideaId);
  }

  async getState(ideaId: IdeaId) {
    const [idea, transcript, conversation] = await Promise.all([
      this.ideas.getById(ideaId),
      this.storage.transcripts.getByIdeaId(ideaId),
      this.conversations.getByIdeaId(ideaId),
    ]);
    return { idea, transcript, conversation };
  }

  async cancelInterview(ideaId: IdeaId): Promise<void> {
    const conversation = await this.conversations.getByIdeaId(ideaId);
    if (conversation) {
      sessionMemory.clear(conversation.sessionId);
      await this.conversations.cancel(conversation);
    }
  }

  private async loadContextBundle(ideaId: IdeaId) {
    const [idea, transcript, settings] = await Promise.all([
      this.ideas.getById(ideaId),
      this.storage.transcripts.getByIdeaId(ideaId),
      this.storage.settings.get(),
    ]);
    if (!idea) throw new AppError("not_found", "Idea not found.");

    const tags = idea.tagIds.length ? await this.storage.tags.getByIds(idea.tagIds) : [];

    return { idea, transcript: transcript ?? null, settings, tags, conversation: null };
  }
}
