import type { AttachmentRepository } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { AudioAttachmentMeta } from "@/domain/entities/attachment";
import { AudioStorage, type SaveAudioInput } from "@/application/storage/audio-storage";

/** Stub — Phase 4 prepares interface for future image attachments. */
export class ImageStorage {
  constructor(
    private readonly attachments: AttachmentRepository,
    private readonly logger: Logger,
  ) {}

  async savePlaceholder(): Promise<never> {
    this.logger.info("image.save.not_implemented");
    throw new Error("Image storage is not implemented yet.");
  }
}

/** Stub — Phase 4 prepares interface for future document attachments. */
export class DocumentStorage {
  constructor(
    private readonly attachments: AttachmentRepository,
    private readonly logger: Logger,
  ) {}

  async savePlaceholder(): Promise<never> {
    this.logger.info("document.save.not_implemented");
    throw new Error("Document storage is not implemented yet.");
  }
}

/**
 * Unified attachment storage facade.
 * Voice recordings, screenshots, PDFs, and future media use this layer.
 */
export class AttachmentStorageService {
  readonly audio: AudioStorage;
  readonly image: ImageStorage;
  readonly document: DocumentStorage;

  constructor(attachments: AttachmentRepository, logger: Logger) {
    this.audio = new AudioStorage(attachments, logger);
    this.image = new ImageStorage(attachments, logger);
    this.document = new DocumentStorage(attachments, logger);
  }

  saveAudio(input: SaveAudioInput): Promise<AudioAttachmentMeta> {
    return this.audio.save(input);
  }

  getBlob(id: string): Promise<Blob | undefined> {
    return this.audio.getBlob(id);
  }
}
