import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { TranscriptionService } from "@/application/speech/transcription-service";
import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { logger } from "@/infrastructure/logging/console-logger";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { AttachmentStorageService } from "@/application/storage/attachment-storage-service";

describe("TranscriptionService", () => {
  let database: IdeaIntelligenceDB;
  const dbName = `stt-test-${crypto.randomUUID()}`;

  beforeEach(async () => {
    database = createDatabase(dbName);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("processes a queued job with mock provider", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const ideas = new IdeaStorageService(storage, logger);
    const attachments = new AttachmentStorageService(storage.attachments, logger);
    const service = new TranscriptionService(storage, logger, providers);

    const idea = await ideas.create({
      id: "idea-stt-1",
      status: "recording",
      title: "Test",
      summary: "",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    const audio = new Blob(["fake-audio-bytes"], { type: "audio/webm" });
    const attachment = await attachments.saveAudio({
      ideaId: idea.id,
      blob: audio,
      fileName: "test.webm",
      durationMs: 1200,
      sampleRate: 44100,
    });

    const job = await service.enqueueAfterRecording({
      ideaId: idea.id,
      attachmentId: attachment.id,
      providerId: "mock",
    });
    expect(job.status).toBe("pending");

    const transcript = await service.processJob(job.id);
    expect(transcript?.text.length).toBeGreaterThan(0);
    expect(transcript?.status).toBe("completed");

    const status = await service.getStatusForIdea(idea.id);
    expect(status.status).toBe("completed");

    const updatedIdea = await ideas.getById(idea.id);
    expect(updatedIdea?.status).toBe("interviewing");
    expect(updatedIdea?.summary).toContain(transcript?.text.slice(0, 20) ?? "");
  });

  it("records version history after transcription", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const ideas = new IdeaStorageService(storage, logger);
    const attachments = new AttachmentStorageService(storage.attachments, logger);
    const service = new TranscriptionService(storage, logger, providers);

    const idea = await ideas.create({
      id: "idea-stt-2",
      status: "recording",
      title: "Version test",
      summary: "",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    const attachment = await attachments.saveAudio({
      ideaId: idea.id,
      blob: new Blob(["audio"], { type: "audio/webm" }),
      fileName: "v.webm",
      durationMs: 500,
      sampleRate: null,
    });

    const job = await service.enqueueAfterRecording({
      ideaId: idea.id,
      attachmentId: attachment.id,
      providerId: "mock",
    });
    const transcript = await service.processJob(job.id);
    const versions = await service.listVersions(transcript!.id);
    expect(versions.length).toBe(1);
    expect(versions[0]?.changeType).toBe("stt");
  });
});
