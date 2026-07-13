import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { KnowledgeCompiler } from "@/application/knowledge/knowledge-compiler";
import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { logger } from "@/infrastructure/logging/console-logger";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import {
  TranscriptStorageService,
  ConversationStorageService,
} from "@/application/services/entity-storage-services";

describe("KnowledgeCompiler", () => {
  let database: IdeaIntelligenceDB;
  const dbName = `knowledge-${crypto.randomUUID()}`;

  beforeEach(async () => {
    database = createDatabase(dbName);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  async function seedReadyIdea(storage: ReturnType<typeof createDexieUnitOfWork>) {
    const ideas = new IdeaStorageService(storage, logger);
    const transcripts = new TranscriptStorageService(storage, logger);
    const conversations = new ConversationStorageService(storage, logger);

    const idea = await ideas.create({
      id: "idea-k1",
      status: "interviewing",
      title: "Voice knowledge app",
      summary: "Structure voice notes with AI",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    await transcripts.save({
      id: "tk1",
      ideaId: idea.id,
      attachmentId: null,
      rawText: "voice app for structured ideas",
      text: "Voice app for structured ideas.",
      editedText: null,
      language: "en",
      confidenceScore: 0.9,
      wordCount: 5,
      durationMs: 2000,
      source: "mock",
      status: "completed",
      versionNumber: 1,
      errorDetails: null,
      metadata: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await conversations.save({
      id: "ck1",
      sessionId: "ck1",
      ideaId: idea.id,
      messages: [
        {
          id: "m1",
          role: "assistant",
          content: "Who is this for?",
          createdAt: new Date().toISOString(),
        },
        {
          id: "m2",
          role: "user",
          content: "Busy founders capturing product ideas on walks.",
          createdAt: new Date().toISOString(),
        },
      ],
      progress: 100,
      isComplete: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return idea;
  }

  it("generates structured knowledge and persists version", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const compiler = new KnowledgeCompiler(storage, logger, providers);
    const idea = await seedReadyIdea(storage);

    const result = await compiler.compile(idea.id);
    expect(result.document.title.length).toBeGreaterThan(0);
    expect(result.document.problemStatement).toBeTruthy();
    expect(result.versionNumber).toBe(1);

    const analysis = await storage.analyses.getByIdeaId(idea.id);
    expect(analysis?.document.versionNumber).toBe(1);

    const versions = await storage.knowledgeVersions.listByIdeaId(idea.id);
    expect(versions).toHaveLength(1);
    expect(versions[0]?.changeType).toBe("ai_generate");

    const updatedIdea = await storage.ideas.getById(idea.id);
    expect(updatedIdea?.status).toBe("complete");
  });

  it("creates a new version on regeneration", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const compiler = new KnowledgeCompiler(storage, logger, providers);
    const idea = await seedReadyIdea(storage);

    const first = await compiler.compile(idea.id);
    const second = await compiler.compile(idea.id, { regenerate: true });
    expect(second.versionNumber).toBe(first.versionNumber + 1);

    const versions = await storage.knowledgeVersions.listByIdeaId(idea.id);
    expect(versions).toHaveLength(2);
  });

  it("saves manual edits as a new version", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const compiler = new KnowledgeCompiler(storage, logger, providers);
    const idea = await seedReadyIdea(storage);

    const generated = await compiler.compile(idea.id);
    const edited = { ...generated.document, title: "Renamed knowledge title" };
    const saved = await compiler.saveManualEdits(idea.id, edited);

    expect(saved.document.title).toBe("Renamed knowledge title");
    expect(saved.versionNumber).toBe(2);

    const versions = await storage.knowledgeVersions.listByIdeaId(idea.id);
    expect(versions.some((v) => v.changeType === "manual_edit")).toBe(true);
  });

  it("rejects generation without completed interview", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const compiler = new KnowledgeCompiler(storage, logger, providers);
    const ideas = new IdeaStorageService(storage, logger);
    const transcripts = new TranscriptStorageService(storage, logger);

    const idea = await ideas.create({
      id: "idea-k2",
      status: "interviewing",
      title: "Incomplete",
      summary: "No interview yet",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    await transcripts.save({
      id: "tk2",
      ideaId: idea.id,
      attachmentId: null,
      rawText: "some text",
      text: "Some text.",
      editedText: null,
      language: "en",
      confidenceScore: 0.9,
      wordCount: 2,
      durationMs: 1000,
      source: "mock",
      status: "completed",
      versionNumber: 1,
      errorDetails: null,
      metadata: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await expect(compiler.compile(idea.id)).rejects.toThrow();
  });
});
