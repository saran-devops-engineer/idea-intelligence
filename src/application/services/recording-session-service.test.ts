import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { RecordingSessionService } from "@/application/services/recording-session-service";
import { logger } from "@/infrastructure/logging/console-logger";

describe("RecordingSessionService", () => {
  let database: IdeaIntelligenceDB;

  beforeEach(async () => {
    database = createDatabase(`rec-session-${crypto.randomUUID()}`);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("commits recording to attachment storage", async () => {
    const storage = createDexieUnitOfWork(database);
    const service = new RecordingSessionService(storage, logger);
    const blob = new Blob(["audio-bytes"], { type: "audio/webm" });

    const result = await service.commitRecording(
      {
        id: "sess-1",
        ideaId: null,
        attachmentId: null,
        status: "stopped",
        mimeType: "audio/webm",
        durationMs: 2000,
        fileName: "capture.webm",
        sampleRate: null,
        blob,
        errorMessage: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      blob,
    );

    expect(result.idea.status).toBe("recording");
    expect(result.attachment.kind).toBe("audio");
    expect(result.attachment.ideaId).toBe(result.idea.id);
  });

  it("rejects empty blob", async () => {
    const storage = createDexieUnitOfWork(database);
    const service = new RecordingSessionService(storage, logger);
    await expect(
      service.commitRecording(
        {
          id: "sess-2",
          ideaId: null,
          attachmentId: null,
          status: "stopped",
          mimeType: "audio/webm",
          durationMs: 0,
          fileName: "empty.webm",
          sampleRate: null,
          blob: new Blob(),
          errorMessage: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        new Blob(),
      ),
    ).rejects.toThrow(/empty/i);
  });
});
