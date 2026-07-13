import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { logger } from "@/infrastructure/logging/console-logger";
import { SEED_IDEAS } from "@/data/seed/fixtures";

describe("IdeaStorageService", () => {
  let database: IdeaIntelligenceDB;

  beforeEach(async () => {
    database = createDatabase(`idea-svc-${crypto.randomUUID()}`);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("archives an idea and clears pin", async () => {
    const storage = createDexieUnitOfWork(database);
    const service = new IdeaStorageService(storage, logger);
    const idea = SEED_IDEAS[0]!;
    await storage.ideas.upsert(idea);

    const archived = await service.archive(idea.id);
    expect(archived.isArchived).toBe(true);
    expect(archived.isPinned).toBe(false);
  });

  it("rejects invalid idea on save", async () => {
    const storage = createDexieUnitOfWork(database);
    const service = new IdeaStorageService(storage, logger);
    const bad = { ...SEED_IDEAS[0]!, title: "" };
    await expect(service.save(bad)).rejects.toThrow(/Invalid Idea/);
  });

  it("creates version snapshot", async () => {
    const storage = createDexieUnitOfWork(database);
    const service = new IdeaStorageService(storage, logger);
    const idea = SEED_IDEAS[1]!;
    await storage.ideas.upsert(idea);

    const version = await service.snapshotVersion(idea, "Before edit", "edit");
    expect(version.versionNumber).toBe(1);
    expect(version.ideaId).toBe(idea.id);
  });
});
