import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { TranscriptionQueueService } from "@/application/speech/transcription-queue-service";
import { AppError } from "@/domain/errors/app-error";
import { logger } from "@/infrastructure/logging/console-logger";

describe("TranscriptionQueueService", () => {
  let database: IdeaIntelligenceDB;
  const dbName = `queue-test-${crypto.randomUUID()}`;

  beforeEach(async () => {
    database = createDatabase(dbName);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("enqueues a pending job", async () => {
    const storage = createDexieUnitOfWork(database);
    const queue = new TranscriptionQueueService(storage, logger);
    const job = await queue.enqueue({
      ideaId: "idea-1",
      attachmentId: "att-1",
      providerId: "mock",
      language: "en",
    });

    expect(job.status).toBe("pending");
    expect(job.attempts).toBe(0);
  });

  it("returns existing active job for the same idea", async () => {
    const storage = createDexieUnitOfWork(database);
    const queue = new TranscriptionQueueService(storage, logger);
    const first = await queue.enqueue({
      ideaId: "idea-1",
      attachmentId: "att-1",
      providerId: "mock",
      language: "en",
    });
    const second = await queue.enqueue({
      ideaId: "idea-1",
      attachmentId: "att-2",
      providerId: "mock",
      language: "en",
    });
    expect(second.id).toBe(first.id);
  });

  it("transitions through processing and completed", async () => {
    const storage = createDexieUnitOfWork(database);
    const queue = new TranscriptionQueueService(storage, logger);
    const job = await queue.enqueue({
      ideaId: "idea-1",
      attachmentId: "att-1",
      providerId: "mock",
      language: "en",
    });

    const processing = await queue.markProcessing(job);
    expect(processing.status).toBe("processing");
    expect(processing.attempts).toBe(1);

    const completed = await queue.markCompleted(processing, "transcript-1");
    expect(completed.status).toBe("completed");
    expect(completed.transcriptId).toBe("transcript-1");
  });

  it("marks retry when failure is retryable", async () => {
    const storage = createDexieUnitOfWork(database);
    const queue = new TranscriptionQueueService(storage, logger);
    const job = await queue.enqueue({
      ideaId: "idea-1",
      attachmentId: "att-1",
      providerId: "mock",
      language: "en",
    });
    const processing = await queue.markProcessing(job);
    const failed = await queue.markFailed(processing, new AppError("network", "offline"), true);
    expect(failed.status).toBe("retry");
  });
});
