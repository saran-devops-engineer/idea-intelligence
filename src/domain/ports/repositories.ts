import type { KnowledgeVersion } from "@/domain/entities/knowledge-document";
import type { AiInteractionLog } from "@/domain/entities/ai-interaction";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript, TranscriptionJob, TranscriptVersion } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { AppSettings } from "@/domain/entities/settings";
import type { VersionHistory } from "@/domain/entities/version-history";
import type {
  AttachmentBlob,
  AttachmentMeta,
  AudioAttachmentMeta,
} from "@/domain/entities/attachment";
import type { IdeaId, IdeaStatus } from "@/domain/types/ids";

export interface IdeaQueryOptions {
  limit?: number;
  includeArchived?: boolean;
}

export interface IdeaRepository {
  getAll(options?: IdeaQueryOptions): Promise<Idea[]>;
  getById(id: IdeaId): Promise<Idea | undefined>;
  getRecent(limit: number): Promise<Idea[]>;
  getFavorites(): Promise<Idea[]>;
  getPinned(): Promise<Idea[]>;
  getArchived(): Promise<Idea[]>;
  getByStatus(status: IdeaStatus): Promise<Idea[]>;
  getCreatedSince(iso: string): Promise<Idea[]>;
  count(options?: { includeArchived?: boolean }): Promise<number>;
  upsert(idea: Idea): Promise<void>;
  delete(id: IdeaId): Promise<void>;
}

export interface ConversationRepository {
  getByIdeaId(ideaId: IdeaId): Promise<Conversation | undefined>;
  getBySessionId(sessionId: string): Promise<Conversation | undefined>;
  upsert(conversation: Conversation): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TranscriptRepository {
  getByIdeaId(ideaId: IdeaId): Promise<Transcript | undefined>;
  getById(id: string): Promise<Transcript | undefined>;
  upsert(transcript: Transcript): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TranscriptionQueueRepository {
  getById(id: string): Promise<TranscriptionJob | undefined>;
  getByIdeaId(ideaId: IdeaId): Promise<TranscriptionJob | undefined>;
  listByStatus(status: TranscriptionJob["status"]): Promise<TranscriptionJob[]>;
  listPending(): Promise<TranscriptionJob[]>;
  upsert(job: TranscriptionJob): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TranscriptVersionRepository {
  listByTranscriptId(transcriptId: string): Promise<TranscriptVersion[]>;
  append(version: TranscriptVersion): Promise<void>;
}

export interface AIAnalysisRepository {
  getAll(): Promise<AIAnalysis[]>;
  getByIdeaId(ideaId: IdeaId): Promise<AIAnalysis | undefined>;
  upsert(analysis: AIAnalysis): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TagRepository {
  getAll(): Promise<Tag[]>;
  getById(id: string): Promise<Tag | undefined>;
  getByIds(ids: string[]): Promise<Tag[]>;
  upsert(tag: Tag): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface CategoryRepository {
  getAll(): Promise<Category[]>;
  getById(id: string): Promise<Category | undefined>;
  upsert(category: Category): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<AppSettings>;
  save(settings: AppSettings): Promise<void>;
}

export interface VersionHistoryRepository {
  listByIdeaId(ideaId: IdeaId): Promise<VersionHistory[]>;
  getLatestVersionNumber(ideaId: IdeaId): Promise<number>;
  append(entry: VersionHistory): Promise<void>;
}

export interface KnowledgeVersionRepository {
  listByIdeaId(ideaId: IdeaId): Promise<KnowledgeVersion[]>;
  getLatestVersionNumber(ideaId: IdeaId): Promise<number>;
  append(version: KnowledgeVersion): Promise<void>;
}

export interface AiInteractionLogRepository {
  append(log: AiInteractionLog): Promise<void>;
  listByIdeaId(ideaId: IdeaId): Promise<AiInteractionLog[]>;
  listBySessionId(sessionId: string): Promise<AiInteractionLog[]>;
}

export interface AttachmentRepository {
  saveMeta(meta: AttachmentMeta | AudioAttachmentMeta): Promise<void>;
  saveBlob(blob: AttachmentBlob): Promise<void>;
  getMeta(id: string): Promise<AttachmentMeta | undefined>;
  getBlob(id: string): Promise<Blob | undefined>;
  listByIdeaId(ideaId: IdeaId): Promise<AttachmentMeta[]>;
  delete(id: string): Promise<void>;
}

/** Aggregate storage port for sync/export orchestration. */
export interface StorageUnitOfWork {
  ideas: IdeaRepository;
  conversations: ConversationRepository;
  transcripts: TranscriptRepository;
  transcriptionQueue: TranscriptionQueueRepository;
  transcriptVersions: TranscriptVersionRepository;
  analyses: AIAnalysisRepository;
  tags: TagRepository;
  categories: CategoryRepository;
  settings: SettingsRepository;
  versions: VersionHistoryRepository;
  attachments: AttachmentRepository;
  aiLogs: AiInteractionLogRepository;
  knowledgeVersions: KnowledgeVersionRepository;
}
