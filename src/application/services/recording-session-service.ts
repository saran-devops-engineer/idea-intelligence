import { nanoid } from "nanoid";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { Idea } from "@/domain/entities/idea";
import type { RecordingSession } from "@/domain/entities/recording";
import type { AudioAttachmentMeta } from "@/domain/entities/attachment";
import { AppError } from "@/domain/errors/app-error";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { AttachmentStorageService } from "@/application/storage/attachment-storage-service";
import { nowIso } from "@/application/services/storage-utils";

export interface CommitRecordingResult {
  idea: Idea;
  attachment: AudioAttachmentMeta;
}

export class RecordingSessionService {
  private readonly ideas: IdeaStorageService;
  private readonly attachments: AttachmentStorageService;

  constructor(storage: StorageUnitOfWork, logger: Logger) {
    this.ideas = new IdeaStorageService(storage, logger);
    this.attachments = new AttachmentStorageService(storage.attachments, logger);
  }

  async ensureDraftIdea(session: RecordingSession): Promise<Idea> {
    if (session.ideaId) {
      const existing = await this.ideas.getById(session.ideaId);
      if (existing) return existing;
    }

    return this.ideas.create({
      id: nanoid(),
      status: "recording",
      title: "Voice capture",
      summary: "",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });
  }

  async commitRecording(session: RecordingSession, blob: Blob): Promise<CommitRecordingResult> {
    if (!blob || blob.size === 0) {
      throw new AppError("recording", "Recording was empty. Try again a bit longer.");
    }

    const idea = await this.ensureDraftIdea(session);
    const attachment = await this.attachments.saveAudio({
      ideaId: idea.id,
      blob,
      fileName: session.fileName ?? `recording-${Date.now()}.webm`,
      durationMs: session.durationMs,
      sampleRate: session.sampleRate,
    });

    const updatedIdea = await this.ideas.save({
      ...idea,
      status: "recording",
      summary: `Audio captured (${Math.round(session.durationMs / 1000)}s)`,
      updatedAt: nowIso(),
    });

    return { idea: updatedIdea, attachment };
  }

  async discardDraft(ideaId: string | null): Promise<void> {
    if (!ideaId) return;
    await this.ideas.delete(ideaId);
  }
}
