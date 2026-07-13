import Dexie, { type EntityTable } from "dexie";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript, TranscriptionJob, TranscriptVersion } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { AppSettings, ExportPreferences } from "@/domain/entities/settings";
import { DEFAULT_EXPORT_PREFERENCES } from "@/domain/entities/settings";
import type { VersionHistory } from "@/domain/entities/version-history";
import type { AttachmentMeta, AudioAttachmentMeta } from "@/domain/entities/attachment";
import type { KnowledgeVersion } from "@/domain/entities/knowledge-document";
import { legacyDocumentToKnowledge } from "@/domain/entities/knowledge-migration";
import { StorageError } from "@/domain/errors/storage-error";

export const DB_NAME = "idea-intelligence-v1";
export const DB_VERSION = 6;

const STORE_SCHEMA_V2 = {
  ideas:
    "id, status, categoryId, isFavorite, isPinned, isArchived, updatedAt, createdAt, lastViewedAt",
  conversations: "id, sessionId, ideaId, updatedAt",
  transcripts: "id, ideaId, updatedAt",
  analyses: "id, ideaId, createdAt",
  tags: "id, name",
  categories: "id, slug, name",
  settings: "id",
  versions: "id, ideaId, createdAt, versionNumber",
  attachmentMeta: "id, ideaId, kind, createdAt",
  attachmentBlobs: "id",
} as const;

const STORE_SCHEMA_V3 = {
  ideas:
    "id, status, categoryId, isFavorite, isPinned, isArchived, updatedAt, createdAt, lastViewedAt",
  conversations: "id, sessionId, ideaId, updatedAt",
  transcripts: "id, ideaId, updatedAt",
  analyses: "id, ideaId, createdAt",
  tags: "id, name",
  categories: "id, slug, name",
  settings: "id",
  versions: "id, ideaId, createdAt, versionNumber",
  attachmentMeta: "id, ideaId, kind, createdAt, updatedAt, recordingStatus",
  attachmentBlobs: "id",
} as const;

const STORE_SCHEMA_V4 = {
  ideas:
    "id, status, categoryId, isFavorite, isPinned, isArchived, updatedAt, createdAt, lastViewedAt",
  conversations: "id, sessionId, ideaId, updatedAt",
  transcripts: "id, ideaId, attachmentId, status, updatedAt",
  transcriptionQueue: "id, ideaId, attachmentId, status, updatedAt",
  transcriptVersions: "id, transcriptId, ideaId, versionNumber, createdAt",
  analyses: "id, ideaId, createdAt",
  tags: "id, name",
  categories: "id, slug, name",
  settings: "id",
  versions: "id, ideaId, createdAt, versionNumber",
  attachmentMeta: "id, ideaId, kind, createdAt, updatedAt, recordingStatus",
  attachmentBlobs: "id",
} as const;

const STORE_SCHEMA_V5 = {
  ...STORE_SCHEMA_V4,
  aiLogs: "id, ideaId, sessionId, task, providerId, createdAt",
} as const;

const STORE_SCHEMA_V6 = {
  ...STORE_SCHEMA_V5,
  knowledgeVersions: "id, ideaId, analysisId, versionNumber, createdAt",
} as const;

export interface SettingsRow {
  id: "app";
  value: AppSettings;
}

export interface AttachmentBlobRow {
  id: string;
  blob: Blob;
}

/**
 * Dexie database — repositories must not leak this type outside infrastructure.
 */
export class IdeaIntelligenceDB extends Dexie {
  ideas!: EntityTable<Idea, "id">;
  conversations!: EntityTable<Conversation, "id">;
  transcripts!: EntityTable<Transcript, "id">;
  transcriptionQueue!: EntityTable<TranscriptionJob, "id">;
  transcriptVersions!: EntityTable<TranscriptVersion, "id">;
  analyses!: EntityTable<AIAnalysis, "id">;
  tags!: EntityTable<Tag, "id">;
  categories!: EntityTable<Category, "id">;
  settings!: EntityTable<SettingsRow, "id">;
  versions!: EntityTable<VersionHistory, "id">;
  attachmentMeta!: EntityTable<AttachmentMeta | AudioAttachmentMeta, "id">;
  attachmentBlobs!: EntityTable<AttachmentBlobRow, "id">;
  aiLogs!: EntityTable<AiInteractionLog, "id">;
  knowledgeVersions!: EntityTable<KnowledgeVersion, "id">;

  constructor(name = DB_NAME) {
    super(name);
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

    this.version(2)
      .stores(STORE_SCHEMA_V2)
      .upgrade(async (tx) => {
        await tx
          .table<Idea>("ideas")
          .toCollection()
          .modify((idea) => {
            if (idea.lastViewedAt === undefined) idea.lastViewedAt = null;
          });

        await tx
          .table<Transcript>("transcripts")
          .toCollection()
          .modify((transcript) => {
            if (transcript.rawText === undefined) {
              transcript.rawText = transcript.text ?? "";
            }
          });

        await tx
          .table<Conversation>("conversations")
          .toCollection()
          .modify((conversation) => {
            if (!conversation.sessionId) conversation.sessionId = conversation.id;
          });

        let versionCounter = 0;
        await tx
          .table<VersionHistory>("versions")
          .toCollection()
          .modify((version) => {
            versionCounter += 1;
            if (version.versionNumber === undefined) version.versionNumber = versionCounter;
            if (!version.changeType) version.changeType = "edit";
          });

        const settingsRow = await tx.table<SettingsRow>("settings").get("app");
        if (settingsRow?.value) {
          const value = settingsRow.value;
          if (!value.language) value.language = "en";
          if (!value.exportPreferences) {
            value.exportPreferences = { ...DEFAULT_EXPORT_PREFERENCES };
          } else {
            value.exportPreferences = {
              ...DEFAULT_EXPORT_PREFERENCES,
              ...value.exportPreferences,
            } as ExportPreferences;
          }
          await tx.table<SettingsRow>("settings").put(settingsRow);
        }
      });

    this.version(3)
      .stores(STORE_SCHEMA_V3)
      .upgrade(async (tx) => {
        const now = new Date().toISOString();
        await tx
          .table("attachmentMeta")
          .toCollection()
          .modify((meta: Record<string, unknown>) => {
            if (!meta.fileName) meta.fileName = `attachment-${meta.id}.bin`;
            if (!meta.updatedAt) meta.updatedAt = meta.createdAt ?? now;
            if (meta.kind === "audio") {
              if (meta.durationMs === undefined) meta.durationMs = 0;
              if (meta.sampleRate === undefined) meta.sampleRate = null;
              if (!meta.recordingStatus) meta.recordingStatus = "saved";
              if (meta.language === undefined) meta.language = null;
              if (meta.sourceDevice === undefined) meta.sourceDevice = null;
            }
          });
      });

    this.version(4)
      .stores(STORE_SCHEMA_V4)
      .upgrade(async (tx) => {
        await tx
          .table<Transcript>("transcripts")
          .toCollection()
          .modify((transcript) => {
            if (transcript.editedText === undefined) transcript.editedText = null;
            if (transcript.confidenceScore === undefined) transcript.confidenceScore = null;
            if (transcript.wordCount === undefined) {
              transcript.wordCount = (transcript.text ?? "").split(/\s+/).filter(Boolean).length;
            }
            if (transcript.durationMs === undefined) transcript.durationMs = null;
            if (!transcript.status) transcript.status = "completed";
            if (transcript.versionNumber === undefined) transcript.versionNumber = 1;
            if (transcript.errorDetails === undefined) transcript.errorDetails = null;
            if (transcript.metadata === undefined) transcript.metadata = null;
            if (!transcript.source) transcript.source = "mock";
          });
      });

    this.version(5).stores(STORE_SCHEMA_V5);

    this.version(6)
      .stores(STORE_SCHEMA_V6)
      .upgrade(async (tx) => {
        const analyses = await tx.table<AIAnalysis>("analyses").toArray();
        for (const analysis of analyses) {
          const legacyDoc = analysis.document as unknown as Record<string, unknown>;
          const idea = await tx.table<Idea>("ideas").get(analysis.ideaId);
          const migrated = legacyDocumentToKnowledge(legacyDoc, {
            title: idea?.title ?? "Untitled idea",
            versionNumber: 1,
          });
          analysis.document = migrated;
          await tx.table<AIAnalysis>("analyses").put(analysis);

          const existing = await tx
            .table<KnowledgeVersion>("knowledgeVersions")
            .where("ideaId")
            .equals(analysis.ideaId)
            .count();
          if (existing === 0) {
            await tx.table<KnowledgeVersion>("knowledgeVersions").add({
              id: `${analysis.id}-v1`,
              ideaId: analysis.ideaId,
              analysisId: analysis.id,
              versionNumber: 1,
              changeType: "ai_generate",
              label: "Migrated from analysis",
              document: migrated,
              createdAt: analysis.createdAt,
            });
          }
        }
      });
  }
}

export function createDatabase(name = DB_NAME): IdeaIntelligenceDB {
  return new IdeaIntelligenceDB(name);
}

export const db = createDatabase();

export async function assertDatabaseReady(database: IdeaIntelligenceDB = db): Promise<void> {
  try {
    await database.open();
  } catch (error) {
    throw new StorageError("migration_failed", "Failed to open or migrate database.", error);
  }
}
