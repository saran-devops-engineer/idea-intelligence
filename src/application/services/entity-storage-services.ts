import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag } from "@/domain/entities/taxonomy";
import type { Category } from "@/domain/entities/taxonomy";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import {
  aiAnalysisSchema,
  categorySchema,
  conversationSchema,
  tagSchema,
  transcriptSchema,
} from "@/domain/schemas";
import { nowIso, parseEntity } from "@/application/services/storage-utils";

export class ConversationStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async getByIdeaId(ideaId: string): Promise<Conversation | undefined> {
    const conversation = await this.storage.conversations.getByIdeaId(ideaId);
    if (!conversation) return undefined;
    return parseEntity(conversationSchema, conversation, "Conversation");
  }

  async save(conversation: Conversation): Promise<Conversation> {
    const parsed = parseEntity(
      conversationSchema,
      { ...conversation, updatedAt: nowIso() },
      "Conversation",
    );
    await this.storage.conversations.upsert(parsed);
    this.logger.info("conversation.saved", { id: parsed.id });
    return parsed;
  }
}

export class TranscriptStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async save(transcript: Transcript): Promise<Transcript> {
    const parsed = parseEntity(
      transcriptSchema,
      { ...transcript, updatedAt: nowIso() },
      "Transcript",
    );
    await this.storage.transcripts.upsert(parsed);
    this.logger.info("transcript.saved", { ideaId: parsed.ideaId });
    return parsed;
  }
}

export class AnalysisStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async save(analysis: AIAnalysis): Promise<AIAnalysis> {
    const parsed = parseEntity(aiAnalysisSchema, analysis, "AIAnalysis") as AIAnalysis;
    await this.storage.analyses.upsert(parsed);
    this.logger.info("analysis.saved", { ideaId: parsed.ideaId });
    return parsed;
  }
}

export class TaxonomyStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async saveTag(tag: Tag): Promise<Tag> {
    const parsed = parseEntity(tagSchema, tag, "Tag");
    await this.storage.tags.upsert(parsed);
    return parsed;
  }

  async saveCategory(category: Category): Promise<Category> {
    const parsed = parseEntity(categorySchema, category, "Category");
    await this.storage.categories.upsert(parsed);
    return parsed;
  }
}
