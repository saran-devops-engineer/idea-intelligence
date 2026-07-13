import { nanoid } from "nanoid";
import type { Transcript, TranscriptionJob, TranscriptVersion } from "@/domain/entities/transcript";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { AttachmentId, IdeaId, SpeechProviderId } from "@/domain/types/ids";
import { AppError, toAppError } from "@/domain/errors/app-error";
import { transcriptSchema, transcriptVersionSchema } from "@/domain/schemas";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { AttachmentStorageService } from "@/application/storage/attachment-storage-service";
import { TranscriptStorageService } from "@/application/services/entity-storage-services";
import { TranscriptionQueueService } from "@/application/speech/transcription-queue-service";
import { countWords, normalizeTranscript } from "@/application/speech/transcript-normalizer";
import { isOnline } from "@/application/speech/connectivity";
import { nowIso, parseEntity } from "@/application/services/storage-utils";
import {
  providerIdToSource,
  requiresServerProxy,
} from "@/infrastructure/speech/provider-source-map";
import {
  assertNonEmptyAudio,
  assertTranscriptText,
  isRetryableError,
  mapOfflineError,
  mapProviderError,
} from "@/infrastructure/speech/speech-error-mapper";
import { transcribeViaApi } from "@/infrastructure/speech/client-transcribe-client";

export type TranscriptionUiStatus =
  "none" | "pending" | "processing" | "completed" | "failed" | "retry";

export interface TranscriptionStatusView {
  status: TranscriptionUiStatus;
  message: string | null;
  canRetry: boolean;
  jobId: string | null;
  transcriptPreview: string | null;
}

export class TranscriptionService {
  private readonly ideas: IdeaStorageService;
  private readonly attachments: AttachmentStorageService;
  private readonly transcripts: TranscriptStorageService;
  private readonly queue: TranscriptionQueueService;

  constructor(
    storage: StorageUnitOfWork,
    logger: Logger,
    private readonly providers: ProviderRegistry,
  ) {
    this.ideas = new IdeaStorageService(storage, logger);
    this.attachments = new AttachmentStorageService(storage.attachments, logger);
    this.transcripts = new TranscriptStorageService(storage, logger);
    this.queue = new TranscriptionQueueService(storage, logger);
    this.storage = storage;
    this.logger = logger;
  }

  private readonly storage: StorageUnitOfWork;
  private readonly logger: Logger;

  async enqueueAfterRecording(input: {
    ideaId: IdeaId;
    attachmentId: AttachmentId;
    providerId?: SpeechProviderId;
    language?: string | null;
  }): Promise<TranscriptionJob> {
    const settings = await this.storage.settings.get();
    const job = await this.queue.enqueue({
      ideaId: input.ideaId,
      attachmentId: input.attachmentId,
      providerId: input.providerId ?? settings.speechProvider,
      language: input.language ?? settings.language ?? null,
    });

    const idea = await this.ideas.getById(input.ideaId);
    if (!idea) {
      throw new AppError("not_found", `Idea ${input.ideaId} not found for transcription.`);
    }
    await this.ideas.save({ ...idea, status: "transcribing" });

    if (isOnline()) {
      void this.processJob(job.id).catch((error) => {
        this.logger.warn("transcription.process_failed", {
          jobId: job.id,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }

    return job;
  }

  async processPendingQueue(): Promise<void> {
    if (!isOnline()) return;
    const jobs = await this.queue.listPending();
    for (const job of jobs) {
      await this.processJob(job.id);
    }
  }

  async processJob(jobId: string): Promise<Transcript | null> {
    const job = await this.queue.getById(jobId);
    if (!job) {
      throw new AppError("not_found", `Transcription job ${jobId} not found.`);
    }
    if (job.status === "completed" || job.status === "cancelled") {
      return job.transcriptId
        ? ((await this.storage.transcripts.getById(job.transcriptId)) ?? null)
        : null;
    }
    if (!isOnline()) {
      throw mapOfflineError();
    }

    const processing = await this.queue.markProcessing(job);
    await this.upsertDraftTranscript(processing);

    try {
      const audio = await this.loadAudio(processing.attachmentId);
      const result = await this.transcribeAudio(audio, processing.providerId, processing.language);
      const transcript = await this.persistSuccess(processing, result, audio);
      await this.queue.markCompleted(processing, transcript.id);
      await this.restoreIdeaAfterSuccess(processing.ideaId, transcript.text);
      this.logger.info("transcription.completed", {
        jobId: processing.id,
        ideaId: processing.ideaId,
      });
      return transcript;
    } catch (error) {
      const appError = toAppError(error, "transcription");
      await this.queue.markFailed(processing, appError, isRetryableError(appError.code));
      await this.markTranscriptFailed(processing, appError.message);
      throw appError;
    }
  }

  async retryJob(jobId: string): Promise<Transcript | null> {
    const job = await this.queue.getById(jobId);
    if (!job) throw new AppError("not_found", "Transcription job not found.");
    const reset = await this.queue.resetForRetry(job);
    return this.processJob(reset.id);
  }

  async cancelJob(jobId: string): Promise<void> {
    const job = await this.queue.getById(jobId);
    if (!job) return;
    await this.queue.markCancelled(job);
  }

  async getStatusForIdea(ideaId: IdeaId): Promise<TranscriptionStatusView> {
    const job = await this.queue.getByIdeaId(ideaId);
    const transcript = await this.storage.transcripts.getByIdeaId(ideaId);

    if (!job && !transcript) {
      return {
        status: "none",
        message: null,
        canRetry: false,
        jobId: null,
        transcriptPreview: null,
      };
    }

    if (job?.status === "pending") {
      return {
        status: "pending",
        message: isOnline() ? "Transcription pending" : "Queued offline — will run when online",
        canRetry: false,
        jobId: job.id,
        transcriptPreview: null,
      };
    }
    if (job?.status === "processing") {
      return {
        status: "processing",
        message: "Transcribing audio…",
        canRetry: false,
        jobId: job.id,
        transcriptPreview: null,
      };
    }
    if (job?.status === "retry") {
      return {
        status: "retry",
        message: job.lastError ?? "Transcription failed — retry available",
        canRetry: true,
        jobId: job.id,
        transcriptPreview: transcript?.text ?? null,
      };
    }
    if (job?.status === "failed") {
      return {
        status: "failed",
        message: job.lastError ?? "Transcription failed",
        canRetry: job.attempts < job.maxAttempts,
        jobId: job.id,
        transcriptPreview: transcript?.text ?? null,
      };
    }
    if (transcript?.status === "completed" || job?.status === "completed") {
      return {
        status: "completed",
        message: "Transcript ready",
        canRetry: false,
        jobId: job?.id ?? null,
        transcriptPreview: transcript?.text ?? null,
      };
    }

    return {
      status: "none",
      message: null,
      canRetry: false,
      jobId: job?.id ?? null,
      transcriptPreview: transcript?.text ?? null,
    };
  }

  async saveManualEdit(transcriptId: string, editedText: string): Promise<Transcript> {
    const existing = await this.storage.transcripts.getById(transcriptId);
    if (!existing) throw new AppError("not_found", "Transcript not found.");

    const nextVersion = existing.versionNumber + 1;
    const updated = await this.transcripts.save({
      ...existing,
      editedText,
      text: editedText,
      status: "final",
      versionNumber: nextVersion,
    });

    await this.appendVersion(updated, "edit");
    return updated;
  }

  listVersions(transcriptId: string): Promise<TranscriptVersion[]> {
    return this.storage.transcriptVersions.listByTranscriptId(transcriptId);
  }

  private async loadAudio(attachmentId: AttachmentId): Promise<Blob> {
    const blob = await this.attachments.getBlob(attachmentId);
    if (!blob) {
      throw new AppError("corrupted_recording", "Audio attachment is missing.");
    }
    assertNonEmptyAudio(blob);
    return blob;
  }

  private async transcribeAudio(
    audio: Blob,
    providerId: SpeechProviderId,
    language: string | null,
  ) {
    if (requiresServerProxy(providerId)) {
      return transcribeViaApi(audio, providerId, language);
    }

    try {
      const provider = this.providers.getSpeech(providerId);
      return await provider.transcribe(audio, {
        language: language ?? undefined,
        mimeType: audio.type,
      });
    } catch (error) {
      throw mapProviderError(error, providerId);
    }
  }

  private async persistSuccess(
    job: TranscriptionJob,
    result: Awaited<ReturnType<typeof this.transcribeAudio>>,
    audio: Blob,
  ): Promise<Transcript> {
    const normalized = normalizeTranscript(result.rawText);
    assertTranscriptText(normalized);

    const existing = await this.storage.transcripts.getByIdeaId(job.ideaId);
    const now = nowIso();
    const versionNumber = (existing?.versionNumber ?? 0) + 1;

    const transcript = parseEntity(
      transcriptSchema,
      {
        id: existing?.id ?? nanoid(),
        ideaId: job.ideaId,
        attachmentId: job.attachmentId,
        rawText: result.rawText,
        text: normalized,
        editedText: existing?.editedText ?? null,
        language: result.language ?? job.language,
        confidenceScore: result.confidence ?? null,
        wordCount: countWords(normalized),
        durationMs: result.durationMs ?? null,
        source: providerIdToSource(job.providerId),
        status: "completed",
        versionNumber,
        errorDetails: null,
        metadata: { mimeType: audio.type, byteLength: audio.size },
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      },
      "Transcript",
    );

    await this.transcripts.save(transcript);
    await this.appendVersion(transcript, existing ? "retranscribe" : "stt");
    return transcript;
  }

  private async upsertDraftTranscript(job: TranscriptionJob): Promise<void> {
    const existing = await this.storage.transcripts.getByIdeaId(job.ideaId);
    const now = nowIso();
    const draft = parseEntity(
      transcriptSchema,
      {
        id: existing?.id ?? nanoid(),
        ideaId: job.ideaId,
        attachmentId: job.attachmentId,
        rawText: existing?.rawText ?? "",
        text: existing?.text ?? "",
        editedText: existing?.editedText ?? null,
        language: job.language,
        confidenceScore: existing?.confidenceScore ?? null,
        wordCount: existing?.wordCount ?? 0,
        durationMs: existing?.durationMs ?? null,
        source: providerIdToSource(job.providerId),
        status: "processing",
        versionNumber: existing?.versionNumber ?? 1,
        errorDetails: null,
        metadata: existing?.metadata ?? null,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      },
      "Transcript",
    );
    await this.transcripts.save(draft);
  }

  private async markTranscriptFailed(job: TranscriptionJob, message: string): Promise<void> {
    const existing = await this.storage.transcripts.getByIdeaId(job.ideaId);
    if (!existing) return;
    await this.transcripts.save({
      ...existing,
      status: "failed",
      errorDetails: message,
    });
  }

  private async restoreIdeaAfterSuccess(ideaId: IdeaId, transcriptText: string): Promise<void> {
    const idea = await this.ideas.getById(ideaId);
    if (!idea) return;
    await this.ideas.save({
      ...idea,
      status: "interviewing",
      summary: transcriptText.slice(0, 160),
    });
  }

  private async appendVersion(
    transcript: Transcript,
    changeType: TranscriptVersion["changeType"],
  ): Promise<void> {
    const version = parseEntity(
      transcriptVersionSchema,
      {
        id: nanoid(),
        transcriptId: transcript.id,
        ideaId: transcript.ideaId,
        versionNumber: transcript.versionNumber,
        rawText: transcript.rawText,
        text: transcript.text,
        editedText: transcript.editedText,
        changeType,
        createdAt: nowIso(),
      },
      "TranscriptVersion",
    );
    await this.storage.transcriptVersions.append(version);
  }
}
