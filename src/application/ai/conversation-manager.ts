import { nanoid } from "nanoid";
import type { Conversation, ConversationMessage } from "@/domain/entities/conversation";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { IdeaId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";
import { conversationSchema } from "@/domain/schemas";
import { nowIso, parseEntity } from "@/application/services/storage-utils";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

export class ConversationManager {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async getByIdeaId(ideaId: IdeaId): Promise<Conversation | undefined> {
    return this.storage.conversations.getByIdeaId(ideaId);
  }

  async ensureSession(ideaId: IdeaId): Promise<Conversation> {
    const existing = await this.storage.conversations.getByIdeaId(ideaId);
    if (existing) {
      this.assertNotTimedOut(existing);
      return existing;
    }

    const now = nowIso();
    const conversation = parseEntity(
      conversationSchema,
      {
        id: nanoid(),
        sessionId: nanoid(),
        ideaId,
        messages: [],
        progress: 0,
        isComplete: false,
        createdAt: now,
        updatedAt: now,
      },
      "Conversation",
    );
    await this.storage.conversations.upsert(conversation);
    this.logger.info("conversation.started", { ideaId, sessionId: conversation.sessionId });
    return conversation;
  }

  async appendMessage(
    conversation: Conversation,
    role: ConversationMessage["role"],
    content: string,
  ): Promise<Conversation> {
    const message: ConversationMessage = {
      id: nanoid(),
      role,
      content,
      createdAt: nowIso(),
    };
    return this.save({
      ...conversation,
      messages: [...conversation.messages, message],
    });
  }

  async updateProgress(
    conversation: Conversation,
    progress: number,
    isComplete: boolean,
  ): Promise<Conversation> {
    return this.save({
      ...conversation,
      progress,
      isComplete,
    });
  }

  async save(conversation: Conversation): Promise<Conversation> {
    const parsed = parseEntity(
      conversationSchema,
      { ...conversation, updatedAt: nowIso() },
      "Conversation",
    );
    await this.storage.conversations.upsert(parsed);
    return parsed;
  }

  async cancel(conversation: Conversation): Promise<void> {
    await this.storage.conversations.delete(conversation.id);
    this.logger.info("conversation.cancelled", { id: conversation.id });
  }

  private assertNotTimedOut(conversation: Conversation): void {
    const updated = new Date(conversation.updatedAt).getTime();
    if (Date.now() - updated > SESSION_TIMEOUT_MS) {
      throw new AppError(
        "timeout",
        "This interview session timed out. Start a fresh conversation.",
      );
    }
  }
}
