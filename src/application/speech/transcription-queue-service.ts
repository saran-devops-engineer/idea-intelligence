import { nanoid } from "nanoid";
import type { TranscriptionJob } from "@/domain/entities/transcript";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { AttachmentId, IdeaId, SpeechProviderId } from "@/domain/types/ids";
import { AppError } from "@/domain/errors/app-error";
import { transcriptionJobSchema } from "@/domain/schemas";
import { nowIso, parseEntity } from "@/application/services/storage-utils";

const DEFAULT_MAX_ATTEMPTS = 3;

export class TranscriptionQueueService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async enqueue(input: {
    ideaId: IdeaId;
    attachmentId: AttachmentId;
    providerId: SpeechProviderId;
    language: string | null;
  }): Promise<TranscriptionJob> {
    const existing = await this.storage.transcriptionQueue.getByIdeaId(input.ideaId);
    if (existing && existing.status !== "completed" && existing.status !== "cancelled") {
      return existing;
    }

    const now = nowIso();
    const job = parseEntity(
      transcriptionJobSchema,
      {
        id: nanoid(),
        ideaId: input.ideaId,
        attachmentId: input.attachmentId,
        providerId: input.providerId,
        language: input.language,
        status: "pending",
        attempts: 0,
        maxAttempts: DEFAULT_MAX_ATTEMPTS,
        lastError: null,
        transcriptId: null,
        createdAt: now,
        updatedAt: now,
      },
      "TranscriptionJob",
    );

    await this.storage.transcriptionQueue.upsert(job);
    this.logger.info("transcription.enqueued", { jobId: job.id, ideaId: job.ideaId });
    return job;
  }

  async markProcessing(job: TranscriptionJob): Promise<TranscriptionJob> {
    const updated = await this.save({
      ...job,
      status: "processing",
      attempts: job.attempts + 1,
      lastError: null,
    });
    return updated;
  }

  async markCompleted(job: TranscriptionJob, transcriptId: string): Promise<TranscriptionJob> {
    return this.save({
      ...job,
      status: "completed",
      transcriptId,
      lastError: null,
    });
  }

  async markFailed(
    job: TranscriptionJob,
    error: AppError,
    retryable: boolean,
  ): Promise<TranscriptionJob> {
    const canRetry = retryable && job.attempts < job.maxAttempts;
    return this.save({
      ...job,
      status: canRetry ? "retry" : "failed",
      lastError: error.message,
    });
  }

  async markCancelled(job: TranscriptionJob): Promise<TranscriptionJob> {
    return this.save({ ...job, status: "cancelled" });
  }

  async resetForRetry(job: TranscriptionJob): Promise<TranscriptionJob> {
    if (job.status !== "retry" && job.status !== "failed") {
      throw new AppError("validation", "Only failed or retry jobs can be retried.");
    }
    return this.save({
      ...job,
      status: "pending",
      lastError: null,
    });
  }

  listPending(): Promise<TranscriptionJob[]> {
    return this.storage.transcriptionQueue.listPending();
  }

  getByIdeaId(ideaId: IdeaId): Promise<TranscriptionJob | undefined> {
    return this.storage.transcriptionQueue.getByIdeaId(ideaId);
  }

  getById(id: string): Promise<TranscriptionJob | undefined> {
    return this.storage.transcriptionQueue.getById(id);
  }

  private async save(job: TranscriptionJob): Promise<TranscriptionJob> {
    const parsed = parseEntity(
      transcriptionJobSchema,
      { ...job, updatedAt: nowIso() },
      "TranscriptionJob",
    );
    await this.storage.transcriptionQueue.upsert(parsed);
    return parsed;
  }
}
