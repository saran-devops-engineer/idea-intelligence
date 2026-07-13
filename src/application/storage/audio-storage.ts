import { nanoid } from "nanoid";
import type { AttachmentRepository } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { IdeaId } from "@/domain/types/ids";
import type { AudioAttachmentMeta } from "@/domain/entities/attachment";
import { audioAttachmentMetaSchema } from "@/domain/schemas/entities";
import { StorageError } from "@/domain/errors/storage-error";
import { parseEntity, nowIso } from "@/application/services/storage-utils";

export interface SaveAudioInput {
  ideaId: IdeaId | null;
  blob: Blob;
  fileName: string;
  durationMs: number;
  sampleRate?: number | null;
  language?: string | null;
  sourceDevice?: string | null;
}

export class AudioStorage {
  constructor(
    private readonly attachments: AttachmentRepository,
    private readonly logger: Logger,
  ) {}

  async save(input: SaveAudioInput): Promise<AudioAttachmentMeta> {
    if (input.blob.size === 0) {
      throw new StorageError("corrupted_data", "Audio blob is empty.");
    }

    const id = nanoid();
    const now = nowIso();
    const meta: AudioAttachmentMeta = parseEntity(
      audioAttachmentMetaSchema,
      {
        id,
        ideaId: input.ideaId,
        kind: "audio",
        mimeType: input.blob.type || "audio/webm",
        byteLength: input.blob.size,
        fileName: input.fileName,
        durationMs: input.durationMs,
        sampleRate: input.sampleRate ?? null,
        recordingStatus: "saved",
        language: input.language ?? null,
        sourceDevice: input.sourceDevice ?? null,
        createdAt: now,
        updatedAt: now,
      },
      "AudioAttachment",
    );

    try {
      await this.attachments.saveMeta(meta);
      await this.attachments.saveBlob({ id, blob: input.blob });
    } catch (error) {
      throw new StorageError("repository_failed", "Failed to save audio attachment.", error);
    }

    this.logger.info("audio.saved", { id, byteLength: meta.byteLength });
    return meta;
  }

  async delete(id: string): Promise<void> {
    await this.attachments.delete(id);
  }

  async getBlob(id: string): Promise<Blob | undefined> {
    return this.attachments.getBlob(id);
  }
}
