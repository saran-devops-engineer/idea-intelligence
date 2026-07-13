import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { AudioStorage } from "@/application/storage/audio-storage";
import { logger } from "@/infrastructure/logging/console-logger";

describe("AudioStorage", () => {
  let database: IdeaIntelligenceDB;

  beforeEach(async () => {
    database = createDatabase(`audio-${crypto.randomUUID()}`);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("saves audio metadata and blob", async () => {
    const storage = createDexieUnitOfWork(database);
    const audio = new AudioStorage(storage.attachments, logger);
    const blob = new Blob(["test-audio"], { type: "audio/webm" });

    const meta = await audio.save({
      ideaId: "idea-1",
      blob,
      fileName: "test.webm",
      durationMs: 1500,
    });

    expect(meta.kind).toBe("audio");
    expect(meta.byteLength).toBe(blob.size);
    expect(meta.recordingStatus).toBe("saved");

    const loadedMeta = await storage.attachments.getMeta(meta.id);
    expect(loadedMeta?.byteLength).toBe(blob.size);
  });

  it("rejects empty blobs", async () => {
    const storage = createDexieUnitOfWork(database);
    const audio = new AudioStorage(storage.attachments, logger);
    await expect(
      audio.save({
        ideaId: null,
        blob: new Blob(),
        fileName: "empty.webm",
        durationMs: 0,
      }),
    ).rejects.toThrow(/empty/i);
  });
});
