import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { IdeaId } from "@/domain/types/ids";
import { InterviewEngine } from "@/application/ai/interview-engine";
import { ConversationManager } from "@/application/ai/conversation-manager";

/** Application facade for interview UI — delegates to InterviewEngine. */
export class InterviewService {
  private readonly engine: InterviewEngine;
  private readonly conversations: ConversationManager;

  constructor(storage: StorageUnitOfWork, logger: Logger, providers: ProviderRegistry) {
    this.engine = new InterviewEngine(storage, logger, providers);
    this.conversations = new ConversationManager(storage, logger);
    this.storage = storage;
  }

  private readonly storage: StorageUnitOfWork;

  startInterview(ideaId: IdeaId) {
    return this.engine.startInterview(ideaId);
  }

  submitAnswer(ideaId: IdeaId, answer: string) {
    return this.engine.submitAnswer(ideaId, answer);
  }

  getState(ideaId: IdeaId) {
    return this.engine.getState(ideaId);
  }

  cancelInterview(ideaId: IdeaId) {
    return this.engine.cancelInterview(ideaId);
  }

  retryLastTurn(ideaId: IdeaId) {
    return this.engine.generateNextTurn(ideaId);
  }

  getConversation(ideaId: IdeaId) {
    return this.conversations.getByIdeaId(ideaId);
  }

  listTelemetry(ideaId: IdeaId) {
    return this.storage.aiLogs.listByIdeaId(ideaId);
  }
}
