import {
  DEFAULT_EXPORT_PREFERENCES,
  DEFAULT_SETTINGS,
  type AppSettings,
} from "@/domain/entities/settings";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript, TranscriptionJob, TranscriptVersion } from "@/domain/entities/transcript";
import type { KnowledgeVersion } from "@/domain/entities/knowledge-document";
import type { AiInteractionLog } from "@/domain/entities/ai-interaction";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { VersionHistory } from "@/domain/entities/version-history";
import type {
  AttachmentBlob,
  AttachmentMeta,
  AudioAttachmentMeta,
} from "@/domain/entities/attachment";
import type {
  AIAnalysisRepository,
  AttachmentRepository,
  CategoryRepository,
  ConversationRepository,
  IdeaQueryOptions,
  IdeaRepository,
  SettingsRepository,
  StorageUnitOfWork,
  TagRepository,
  TranscriptRepository,
  TranscriptionQueueRepository,
  TranscriptVersionRepository,
  VersionHistoryRepository,
  KnowledgeVersionRepository,
  AiInteractionLogRepository,
} from "@/domain/ports/repositories";
import type { IdeaId, IdeaStatus } from "@/domain/types/ids";
import { wrapRepositoryError } from "@/domain/errors/storage-error";
import { type IdeaIntelligenceDB, db } from "@/infrastructure/db/dexie";

function activeIdeasFilter(idea: Idea, includeArchived = false): boolean {
  return includeArchived || !idea.isArchived;
}

export class DexieIdeaRepository implements IdeaRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async getAll(options?: IdeaQueryOptions): Promise<Idea[]> {
    try {
      const rows = await this.database.ideas.orderBy("updatedAt").reverse().toArray();
      const filtered = rows.filter((idea) => activeIdeasFilter(idea, options?.includeArchived));
      return options?.limit ? filtered.slice(0, options.limit) : filtered;
    } catch (error) {
      throw wrapRepositoryError("ideas.getAll", error);
    }
  }

  getById(id: IdeaId): Promise<Idea | undefined> {
    return this.database.ideas.get(id).catch((error) => {
      throw wrapRepositoryError("ideas.getById", error);
    });
  }

  async getRecent(limit: number): Promise<Idea[]> {
    return this.getAll({ limit, includeArchived: false });
  }

  async getFavorites(): Promise<Idea[]> {
    try {
      const rows = await this.database.ideas
        .filter((idea) => idea.isFavorite && !idea.isArchived)
        .toArray();
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
      throw wrapRepositoryError("ideas.getFavorites", error);
    }
  }

  async getPinned(): Promise<Idea[]> {
    try {
      const rows = await this.database.ideas
        .filter((idea) => idea.isPinned && !idea.isArchived)
        .toArray();
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
      throw wrapRepositoryError("ideas.getPinned", error);
    }
  }

  async getArchived(): Promise<Idea[]> {
    try {
      const rows = await this.database.ideas.filter((idea) => idea.isArchived).toArray();
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
      throw wrapRepositoryError("ideas.getArchived", error);
    }
  }

  async getByStatus(status: IdeaStatus): Promise<Idea[]> {
    try {
      return this.database.ideas
        .where("status")
        .equals(status)
        .and((idea) => !idea.isArchived)
        .reverse()
        .sortBy("updatedAt");
    } catch (error) {
      throw wrapRepositoryError("ideas.getByStatus", error);
    }
  }

  async getCreatedSince(iso: string): Promise<Idea[]> {
    try {
      return this.database.ideas
        .where("createdAt")
        .aboveOrEqual(iso)
        .and((idea) => !idea.isArchived)
        .toArray();
    } catch (error) {
      throw wrapRepositoryError("ideas.getCreatedSince", error);
    }
  }

  async count(options?: { includeArchived?: boolean }): Promise<number> {
    const rows = await this.getAll({ includeArchived: options?.includeArchived ?? false });
    return rows.length;
  }

  async upsert(idea: Idea): Promise<void> {
    try {
      await this.database.ideas.put(idea);
    } catch (error) {
      throw wrapRepositoryError("ideas.upsert", error);
    }
  }

  async delete(id: IdeaId): Promise<void> {
    try {
      await this.database.ideas.delete(id);
    } catch (error) {
      throw wrapRepositoryError("ideas.delete", error);
    }
  }
}

export class DexieConversationRepository implements ConversationRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async getByIdeaId(ideaId: IdeaId): Promise<Conversation | undefined> {
    try {
      return this.database.conversations.where("ideaId").equals(ideaId).first();
    } catch (error) {
      throw wrapRepositoryError("conversations.getByIdeaId", error);
    }
  }

  async getBySessionId(sessionId: string): Promise<Conversation | undefined> {
    try {
      return this.database.conversations.where("sessionId").equals(sessionId).first();
    } catch (error) {
      throw wrapRepositoryError("conversations.getBySessionId", error);
    }
  }

  async upsert(conversation: Conversation): Promise<void> {
    try {
      await this.database.conversations.put(conversation);
    } catch (error) {
      throw wrapRepositoryError("conversations.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.conversations.delete(id);
    } catch (error) {
      throw wrapRepositoryError("conversations.delete", error);
    }
  }
}

export class DexieTranscriptRepository implements TranscriptRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async getByIdeaId(ideaId: IdeaId): Promise<Transcript | undefined> {
    try {
      return this.database.transcripts.where("ideaId").equals(ideaId).first();
    } catch (error) {
      throw wrapRepositoryError("transcripts.getByIdeaId", error);
    }
  }

  getById(id: string): Promise<Transcript | undefined> {
    return this.database.transcripts.get(id).catch((error) => {
      throw wrapRepositoryError("transcripts.getById", error);
    });
  }

  async upsert(transcript: Transcript): Promise<void> {
    try {
      await this.database.transcripts.put(transcript);
    } catch (error) {
      throw wrapRepositoryError("transcripts.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.transcripts.delete(id);
    } catch (error) {
      throw wrapRepositoryError("transcripts.delete", error);
    }
  }
}

export class DexieTranscriptionQueueRepository implements TranscriptionQueueRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  getById(id: string): Promise<TranscriptionJob | undefined> {
    return this.database.transcriptionQueue.get(id).catch((error) => {
      throw wrapRepositoryError("transcriptionQueue.getById", error);
    });
  }

  async getByIdeaId(ideaId: IdeaId): Promise<TranscriptionJob | undefined> {
    try {
      return this.database.transcriptionQueue.where("ideaId").equals(ideaId).first();
    } catch (error) {
      throw wrapRepositoryError("transcriptionQueue.getByIdeaId", error);
    }
  }

  async listByStatus(status: TranscriptionJob["status"]): Promise<TranscriptionJob[]> {
    try {
      return this.database.transcriptionQueue.where("status").equals(status).toArray();
    } catch (error) {
      throw wrapRepositoryError("transcriptionQueue.listByStatus", error);
    }
  }

  async listPending(): Promise<TranscriptionJob[]> {
    try {
      const pending = await this.database.transcriptionQueue
        .where("status")
        .equals("pending")
        .toArray();
      const retry = await this.database.transcriptionQueue
        .where("status")
        .equals("retry")
        .toArray();
      return [...pending, ...retry].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } catch (error) {
      throw wrapRepositoryError("transcriptionQueue.listPending", error);
    }
  }

  async upsert(job: TranscriptionJob): Promise<void> {
    try {
      await this.database.transcriptionQueue.put(job);
    } catch (error) {
      throw wrapRepositoryError("transcriptionQueue.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.transcriptionQueue.delete(id);
    } catch (error) {
      throw wrapRepositoryError("transcriptionQueue.delete", error);
    }
  }
}

export class DexieTranscriptVersionRepository implements TranscriptVersionRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  listByTranscriptId(transcriptId: string): Promise<TranscriptVersion[]> {
    return this.database.transcriptVersions
      .where("transcriptId")
      .equals(transcriptId)
      .reverse()
      .sortBy("versionNumber")
      .catch((error) => {
        throw wrapRepositoryError("transcriptVersions.listByTranscriptId", error);
      });
  }

  async append(version: TranscriptVersion): Promise<void> {
    try {
      await this.database.transcriptVersions.add(version);
    } catch (error) {
      throw wrapRepositoryError("transcriptVersions.append", error);
    }
  }
}

export class DexieAiInteractionLogRepository implements AiInteractionLogRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async append(log: AiInteractionLog): Promise<void> {
    try {
      await this.database.aiLogs.add(log);
    } catch (error) {
      throw wrapRepositoryError("aiLogs.append", error);
    }
  }

  listByIdeaId(ideaId: IdeaId): Promise<AiInteractionLog[]> {
    return this.database.aiLogs
      .where("ideaId")
      .equals(ideaId)
      .reverse()
      .sortBy("createdAt")
      .catch((error) => {
        throw wrapRepositoryError("aiLogs.listByIdeaId", error);
      });
  }

  listBySessionId(sessionId: string): Promise<AiInteractionLog[]> {
    return this.database.aiLogs
      .where("sessionId")
      .equals(sessionId)
      .reverse()
      .sortBy("createdAt")
      .catch((error) => {
        throw wrapRepositoryError("aiLogs.listBySessionId", error);
      });
  }
}

export class DexieAIAnalysisRepository implements AIAnalysisRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  getAll(): Promise<AIAnalysis[]> {
    return this.database.analyses.toArray().catch((error) => {
      throw wrapRepositoryError("analyses.getAll", error);
    });
  }

  async getByIdeaId(ideaId: IdeaId): Promise<AIAnalysis | undefined> {
    try {
      return this.database.analyses.where("ideaId").equals(ideaId).first();
    } catch (error) {
      throw wrapRepositoryError("analyses.getByIdeaId", error);
    }
  }

  async upsert(analysis: AIAnalysis): Promise<void> {
    try {
      await this.database.analyses.put(analysis);
    } catch (error) {
      throw wrapRepositoryError("analyses.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.analyses.delete(id);
    } catch (error) {
      throw wrapRepositoryError("analyses.delete", error);
    }
  }
}

export class DexieTagRepository implements TagRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  getAll(): Promise<Tag[]> {
    return this.database.tags
      .orderBy("name")
      .toArray()
      .catch((error) => {
        throw wrapRepositoryError("tags.getAll", error);
      });
  }

  getById(id: string): Promise<Tag | undefined> {
    return this.database.tags.get(id).catch((error) => {
      throw wrapRepositoryError("tags.getById", error);
    });
  }

  async getByIds(ids: string[]): Promise<Tag[]> {
    if (ids.length === 0) return [];
    try {
      return this.database.tags.where("id").anyOf(ids).toArray();
    } catch (error) {
      throw wrapRepositoryError("tags.getByIds", error);
    }
  }

  async upsert(tag: Tag): Promise<void> {
    try {
      await this.database.tags.put(tag);
    } catch (error) {
      throw wrapRepositoryError("tags.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.tags.delete(id);
    } catch (error) {
      throw wrapRepositoryError("tags.delete", error);
    }
  }
}

export class DexieCategoryRepository implements CategoryRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  getAll(): Promise<Category[]> {
    return this.database.categories
      .orderBy("name")
      .toArray()
      .catch((error) => {
        throw wrapRepositoryError("categories.getAll", error);
      });
  }

  getById(id: string): Promise<Category | undefined> {
    return this.database.categories.get(id).catch((error) => {
      throw wrapRepositoryError("categories.getById", error);
    });
  }

  async upsert(category: Category): Promise<void> {
    try {
      await this.database.categories.put(category);
    } catch (error) {
      throw wrapRepositoryError("categories.upsert", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.categories.delete(id);
    } catch (error) {
      throw wrapRepositoryError("categories.delete", error);
    }
  }
}

export class DexieSettingsRepository implements SettingsRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async get(): Promise<AppSettings> {
    try {
      const row = await this.database.settings.get("app");
      if (!row?.value) return { ...DEFAULT_SETTINGS };
      return {
        ...DEFAULT_SETTINGS,
        ...row.value,
        exportPreferences: {
          ...DEFAULT_EXPORT_PREFERENCES,
          ...row.value.exportPreferences,
        },
      };
    } catch (error) {
      throw wrapRepositoryError("settings.get", error);
    }
  }

  async save(settings: AppSettings): Promise<void> {
    try {
      await this.database.settings.put({ id: "app", value: settings });
    } catch (error) {
      throw wrapRepositoryError("settings.save", error);
    }
  }
}

export class DexieKnowledgeVersionRepository implements KnowledgeVersionRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  listByIdeaId(ideaId: IdeaId): Promise<KnowledgeVersion[]> {
    return this.database.knowledgeVersions
      .where("ideaId")
      .equals(ideaId)
      .reverse()
      .sortBy("versionNumber")
      .catch((error) => {
        throw wrapRepositoryError("knowledgeVersions.listByIdeaId", error);
      });
  }

  async getLatestVersionNumber(ideaId: IdeaId): Promise<number> {
    try {
      const latest = await this.database.knowledgeVersions
        .where("ideaId")
        .equals(ideaId)
        .reverse()
        .sortBy("versionNumber");
      return latest[0]?.versionNumber ?? 0;
    } catch (error) {
      throw wrapRepositoryError("knowledgeVersions.getLatestVersionNumber", error);
    }
  }

  async append(version: KnowledgeVersion): Promise<void> {
    try {
      await this.database.knowledgeVersions.add(version);
    } catch (error) {
      throw wrapRepositoryError("knowledgeVersions.append", error);
    }
  }
}

export class DexieVersionHistoryRepository implements VersionHistoryRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  listByIdeaId(ideaId: IdeaId): Promise<VersionHistory[]> {
    return this.database.versions
      .where("ideaId")
      .equals(ideaId)
      .reverse()
      .sortBy("createdAt")
      .catch((error) => {
        throw wrapRepositoryError("versions.listByIdeaId", error);
      });
  }

  async getLatestVersionNumber(ideaId: IdeaId): Promise<number> {
    try {
      const latest = await this.database.versions
        .where("ideaId")
        .equals(ideaId)
        .reverse()
        .sortBy("versionNumber");
      return latest[0]?.versionNumber ?? 0;
    } catch (error) {
      throw wrapRepositoryError("versions.getLatestVersionNumber", error);
    }
  }

  async append(entry: VersionHistory): Promise<void> {
    try {
      await this.database.versions.add(entry);
    } catch (error) {
      throw wrapRepositoryError("versions.append", error);
    }
  }
}

export class DexieAttachmentRepository implements AttachmentRepository {
  constructor(private readonly database: IdeaIntelligenceDB = db) {}

  async saveMeta(meta: AttachmentMeta | AudioAttachmentMeta): Promise<void> {
    try {
      await this.database.attachmentMeta.put(meta);
    } catch (error) {
      throw wrapRepositoryError("attachments.saveMeta", error);
    }
  }

  async saveBlob(blob: AttachmentBlob): Promise<void> {
    try {
      await this.database.attachmentBlobs.put({ id: blob.id, blob: blob.blob });
    } catch (error) {
      throw wrapRepositoryError("attachments.saveBlob", error);
    }
  }

  getMeta(id: string): Promise<AttachmentMeta | undefined> {
    return this.database.attachmentMeta.get(id).catch((error) => {
      throw wrapRepositoryError("attachments.getMeta", error);
    });
  }

  async getBlob(id: string): Promise<Blob | undefined> {
    try {
      const row = await this.database.attachmentBlobs.get(id);
      return row?.blob;
    } catch (error) {
      throw wrapRepositoryError("attachments.getBlob", error);
    }
  }

  listByIdeaId(ideaId: IdeaId): Promise<AttachmentMeta[]> {
    return this.database.attachmentMeta
      .filter((meta) => meta.ideaId === ideaId)
      .toArray()
      .catch((error) => {
        throw wrapRepositoryError("attachments.listByIdeaId", error);
      });
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.transaction(
        "rw",
        this.database.attachmentMeta,
        this.database.attachmentBlobs,
        async () => {
          await this.database.attachmentMeta.delete(id);
          await this.database.attachmentBlobs.delete(id);
        },
      );
    } catch (error) {
      throw wrapRepositoryError("attachments.delete", error);
    }
  }
}

export function createDexieUnitOfWork(database: IdeaIntelligenceDB = db): StorageUnitOfWork {
  return {
    ideas: new DexieIdeaRepository(database),
    conversations: new DexieConversationRepository(database),
    transcripts: new DexieTranscriptRepository(database),
    transcriptionQueue: new DexieTranscriptionQueueRepository(database),
    transcriptVersions: new DexieTranscriptVersionRepository(database),
    analyses: new DexieAIAnalysisRepository(database),
    tags: new DexieTagRepository(database),
    categories: new DexieCategoryRepository(database),
    settings: new DexieSettingsRepository(database),
    versions: new DexieVersionHistoryRepository(database),
    attachments: new DexieAttachmentRepository(database),
    aiLogs: new DexieAiInteractionLogRepository(database),
    knowledgeVersions: new DexieKnowledgeVersionRepository(database),
  };
}
