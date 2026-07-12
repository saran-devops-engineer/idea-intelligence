import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { AppSettings } from "@/domain/entities/settings";
import type { VersionHistory } from "@/domain/entities/version-history";
import type { AttachmentBlob, AttachmentMeta } from "@/domain/entities/attachment";
import type { IdeaId } from "@/domain/types/ids";

export interface IdeaRepository {
  getAll(): Promise<Idea[]>;
  getById(id: IdeaId): Promise<Idea | undefined>;
  upsert(idea: Idea): Promise<void>;
  delete(id: IdeaId): Promise<void>;
}

export interface ConversationRepository {
  getByIdeaId(ideaId: IdeaId): Promise<Conversation | undefined>;
  upsert(conversation: Conversation): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TranscriptRepository {
  getByIdeaId(ideaId: IdeaId): Promise<Transcript | undefined>;
  upsert(transcript: Transcript): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface AIAnalysisRepository {
  getByIdeaId(ideaId: IdeaId): Promise<AIAnalysis | undefined>;
  upsert(analysis: AIAnalysis): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TagRepository {
  getAll(): Promise<Tag[]>;
  upsert(tag: Tag): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface CategoryRepository {
  getAll(): Promise<Category[]>;
  upsert(category: Category): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<AppSettings>;
  save(settings: AppSettings): Promise<void>;
}

export interface VersionHistoryRepository {
  listByIdeaId(ideaId: IdeaId): Promise<VersionHistory[]>;
  append(entry: VersionHistory): Promise<void>;
}

export interface AttachmentRepository {
  saveMeta(meta: AttachmentMeta): Promise<void>;
  saveBlob(blob: AttachmentBlob): Promise<void>;
  getMeta(id: string): Promise<AttachmentMeta | undefined>;
  getBlob(id: string): Promise<Blob | undefined>;
  delete(id: string): Promise<void>;
}

/** Aggregate storage port for future sync/export orchestration. */
export interface StorageUnitOfWork {
  ideas: IdeaRepository;
  conversations: ConversationRepository;
  transcripts: TranscriptRepository;
  analyses: AIAnalysisRepository;
  tags: TagRepository;
  categories: CategoryRepository;
  settings: SettingsRepository;
  versions: VersionHistoryRepository;
  attachments: AttachmentRepository;
}
