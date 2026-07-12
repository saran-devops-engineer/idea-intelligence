import { DEFAULT_SETTINGS, type AppSettings } from "@/domain/entities/settings";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { VersionHistory } from "@/domain/entities/version-history";
import type { AttachmentBlob, AttachmentMeta } from "@/domain/entities/attachment";
import type {
  AIAnalysisRepository,
  AttachmentRepository,
  CategoryRepository,
  ConversationRepository,
  IdeaRepository,
  SettingsRepository,
  StorageUnitOfWork,
  TagRepository,
  TranscriptRepository,
  VersionHistoryRepository,
} from "@/domain/ports/repositories";
import type { IdeaId } from "@/domain/types/ids";
import { db } from "@/infrastructure/db/dexie";

export class DexieIdeaRepository implements IdeaRepository {
  getAll(): Promise<Idea[]> {
    return db.ideas.orderBy("updatedAt").reverse().toArray();
  }
  getById(id: IdeaId): Promise<Idea | undefined> {
    return db.ideas.get(id);
  }
  async upsert(idea: Idea): Promise<void> {
    await db.ideas.put(idea);
  }
  async delete(id: IdeaId): Promise<void> {
    await db.ideas.delete(id);
  }
}

export class DexieConversationRepository implements ConversationRepository {
  async getByIdeaId(ideaId: IdeaId): Promise<Conversation | undefined> {
    return db.conversations.where("ideaId").equals(ideaId).first();
  }
  async upsert(conversation: Conversation): Promise<void> {
    await db.conversations.put(conversation);
  }
  async delete(id: string): Promise<void> {
    await db.conversations.delete(id);
  }
}

export class DexieTranscriptRepository implements TranscriptRepository {
  async getByIdeaId(ideaId: IdeaId): Promise<Transcript | undefined> {
    return db.transcripts.where("ideaId").equals(ideaId).first();
  }
  async upsert(transcript: Transcript): Promise<void> {
    await db.transcripts.put(transcript);
  }
  async delete(id: string): Promise<void> {
    await db.transcripts.delete(id);
  }
}

export class DexieAIAnalysisRepository implements AIAnalysisRepository {
  async getByIdeaId(ideaId: IdeaId): Promise<AIAnalysis | undefined> {
    return db.analyses.where("ideaId").equals(ideaId).first();
  }
  async upsert(analysis: AIAnalysis): Promise<void> {
    await db.analyses.put(analysis);
  }
  async delete(id: string): Promise<void> {
    await db.analyses.delete(id);
  }
}

export class DexieTagRepository implements TagRepository {
  getAll(): Promise<Tag[]> {
    return db.tags.orderBy("name").toArray();
  }
  async upsert(tag: Tag): Promise<void> {
    await db.tags.put(tag);
  }
  async delete(id: string): Promise<void> {
    await db.tags.delete(id);
  }
}

export class DexieCategoryRepository implements CategoryRepository {
  getAll(): Promise<Category[]> {
    return db.categories.orderBy("name").toArray();
  }
  async upsert(category: Category): Promise<void> {
    await db.categories.put(category);
  }
  async delete(id: string): Promise<void> {
    await db.categories.delete(id);
  }
}

export class DexieSettingsRepository implements SettingsRepository {
  async get(): Promise<AppSettings> {
    const row = await db.settings.get("app");
    return row?.value ?? { ...DEFAULT_SETTINGS };
  }
  async save(settings: AppSettings): Promise<void> {
    await db.settings.put({ id: "app", value: settings });
  }
}

export class DexieVersionHistoryRepository implements VersionHistoryRepository {
  listByIdeaId(ideaId: IdeaId): Promise<VersionHistory[]> {
    return db.versions.where("ideaId").equals(ideaId).reverse().sortBy("createdAt");
  }
  async append(entry: VersionHistory): Promise<void> {
    await db.versions.add(entry);
  }
}

export class DexieAttachmentRepository implements AttachmentRepository {
  async saveMeta(meta: AttachmentMeta): Promise<void> {
    await db.attachmentMeta.put(meta);
  }
  async saveBlob(blob: AttachmentBlob): Promise<void> {
    await db.attachmentBlobs.put({ id: blob.id, blob: blob.blob });
  }
  getMeta(id: string): Promise<AttachmentMeta | undefined> {
    return db.attachmentMeta.get(id);
  }
  async getBlob(id: string): Promise<Blob | undefined> {
    const row = await db.attachmentBlobs.get(id);
    return row?.blob;
  }
  async delete(id: string): Promise<void> {
    await db.transaction("rw", db.attachmentMeta, db.attachmentBlobs, async () => {
      await db.attachmentMeta.delete(id);
      await db.attachmentBlobs.delete(id);
    });
  }
}

export function createDexieUnitOfWork(): StorageUnitOfWork {
  return {
    ideas: new DexieIdeaRepository(),
    conversations: new DexieConversationRepository(),
    transcripts: new DexieTranscriptRepository(),
    analyses: new DexieAIAnalysisRepository(),
    tags: new DexieTagRepository(),
    categories: new DexieCategoryRepository(),
    settings: new DexieSettingsRepository(),
    versions: new DexieVersionHistoryRepository(),
    attachments: new DexieAttachmentRepository(),
  };
}
