import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { SEED_IDEAS, SEED_ANALYSES } from "@/data/seed/fixtures";
import { seedDatabase } from "@/data/seed/seed-database";

describe("Dexie repositories", () => {
  let database: IdeaIntelligenceDB;
  const dbName = `test-${crypto.randomUUID()}`;

  beforeEach(async () => {
    database = createDatabase(dbName);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("persists and retrieves ideas", async () => {
    const storage = createDexieUnitOfWork(database);
    const idea = SEED_IDEAS[0]!;
    await storage.ideas.upsert(idea);
    const loaded = await storage.ideas.getById(idea.id);
    expect(loaded?.title).toBe(idea.title);
  });

  it("lists favorites excluding archived", async () => {
    const storage = createDexieUnitOfWork(database);
    await seedDatabase({ database, storage, force: true });
    const favorites = await storage.ideas.getFavorites();
    expect(favorites.length).toBeGreaterThan(0);
    expect(favorites.every((i) => i.isFavorite && !i.isArchived)).toBe(true);
  });

  it("joins analyses by ideaId", async () => {
    const storage = createDexieUnitOfWork(database);
    await storage.analyses.upsert(SEED_ANALYSES[0]!);
    const analysis = await storage.analyses.getByIdeaId(SEED_ANALYSES[0]!.ideaId);
    expect(analysis?.document.confidenceScore).toBe(7.2);
    expect(analysis?.document.completenessScore).toBe(7.5);
  });

  it("persists knowledge versions", async () => {
    const storage = createDexieUnitOfWork(database);
    const analysis = SEED_ANALYSES[0]!;
    await storage.analyses.upsert(analysis);
    await storage.knowledgeVersions.append({
      id: "kv-test-1",
      ideaId: analysis.ideaId,
      analysisId: analysis.id,
      versionNumber: 1,
      changeType: "ai_generate",
      label: "Test",
      document: analysis.document,
      createdAt: new Date().toISOString(),
    });
    const versions = await storage.knowledgeVersions.listByIdeaId(analysis.ideaId);
    expect(versions).toHaveLength(1);
    expect(await storage.knowledgeVersions.getLatestVersionNumber(analysis.ideaId)).toBe(1);
  });

  it("counts ideas", async () => {
    const storage = createDexieUnitOfWork(database);
    await seedDatabase({ database, storage, force: true });
    const count = await storage.ideas.count();
    expect(count).toBe(SEED_IDEAS.length);
  });

  it("persists transcription queue jobs", async () => {
    const storage = createDexieUnitOfWork(database);
    const now = new Date().toISOString();
    await storage.transcriptionQueue.upsert({
      id: "job-1",
      ideaId: "idea-1",
      attachmentId: "att-1",
      providerId: "mock",
      language: "en",
      status: "pending",
      attempts: 0,
      maxAttempts: 3,
      lastError: null,
      transcriptId: null,
      createdAt: now,
      updatedAt: now,
    });
    const pending = await storage.transcriptionQueue.listPending();
    expect(pending).toHaveLength(1);
  });
});
