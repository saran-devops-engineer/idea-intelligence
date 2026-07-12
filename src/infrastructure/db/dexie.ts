import Dexie, { type EntityTable } from "dexie";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { AppSettings } from "@/domain/entities/settings";
import type { VersionHistory } from "@/domain/entities/version-history";
import type { AttachmentMeta } from "@/domain/entities/attachment";

export interface SettingsRow {
  id: "app";
  value: AppSettings;
}

export interface AttachmentBlobRow {
  id: string;
  blob: Blob;
}

/**
 * Phase 1 Dexie foundation — schema only.
 * Business migrations beyond v1 will use Dexie version upgrades.
 */
export class IdeaIntelligenceDB extends Dexie {
  ideas!: EntityTable<Idea, "id">;
  conversations!: EntityTable<Conversation, "id">;
  transcripts!: EntityTable<Transcript, "id">;
  analyses!: EntityTable<AIAnalysis, "id">;
  tags!: EntityTable<Tag, "id">;
  categories!: EntityTable<Category, "id">;
  settings!: EntityTable<SettingsRow, "id">;
  versions!: EntityTable<VersionHistory, "id">;
  attachmentMeta!: EntityTable<AttachmentMeta, "id">;
  attachmentBlobs!: EntityTable<AttachmentBlobRow, "id">;

  constructor() {
    super("idea-intelligence-v1");
    this.version(1).stores({
      ideas: "id, status, categoryId, isFavorite, isPinned, isArchived, updatedAt, createdAt",
      conversations: "id, ideaId, updatedAt",
      transcripts: "id, ideaId, updatedAt",
      analyses: "id, ideaId, createdAt",
      tags: "id, name",
      categories: "id, slug",
      settings: "id",
      versions: "id, ideaId, createdAt",
      attachmentMeta: "id, ideaId, kind, createdAt",
      attachmentBlobs: "id",
    });
  }
}

export const db = new IdeaIntelligenceDB();
