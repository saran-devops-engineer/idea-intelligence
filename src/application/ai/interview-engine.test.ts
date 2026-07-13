import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { InterviewEngine } from "@/application/ai/interview-engine";
import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { logger } from "@/infrastructure/logging/console-logger";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { TranscriptStorageService } from "@/application/services/entity-storage-services";

describe("InterviewEngine", () => {
  let database: IdeaIntelligenceDB;
  const dbName = `interview-${crypto.randomUUID()}`;

  beforeEach(async () => {
    database = createDatabase(dbName);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("runs a mock interview turn and persists conversation", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const ideas = new IdeaStorageService(storage, logger);
    const transcripts = new TranscriptStorageService(storage, logger);
    const engine = new InterviewEngine(storage, logger, providers);

    const idea = await ideas.create({
      id: "idea-int-1",
      status: "interviewing",
      title: "Overlay reminders",
      summary: "Float reminders on screen",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    await transcripts.save({
      id: "t1",
      ideaId: idea.id,
      attachmentId: null,
      rawText: "reminders while working",
      text: "Reminders while working.",
      editedText: null,
      language: "en",
      confidenceScore: 0.9,
      wordCount: 3,
      durationMs: 1000,
      source: "mock",
      status: "completed",
      versionNumber: 1,
      errorDetails: null,
      metadata: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const result = await engine.startInterview(idea.id);
    expect(result.turn.question.length).toBeGreaterThan(0);
    expect(result.turn.done).toBe(false);

    const state = await engine.getState(idea.id);
    expect(state.conversation?.messages.length).toBeGreaterThan(0);
  });

  it("submits an answer and advances the interview", async () => {
    const storage = createDexieUnitOfWork(database);
    const providers = new ProviderRegistry();
    const ideas = new IdeaStorageService(storage, logger);
    const transcripts = new TranscriptStorageService(storage, logger);
    const engine = new InterviewEngine(storage, logger, providers);

    const idea = await ideas.create({
      id: "idea-int-2",
      status: "interviewing",
      title: "Test",
      summary: "",
      categoryId: null,
      isFavorite: false,
      isPinned: false,
      isArchived: false,
      tagIds: [],
      completedAt: null,
    });

    await transcripts.save({
      id: "t2",
      ideaId: idea.id,
      attachmentId: null,
      rawText: "idea",
      text: "An idea about productivity.",
      editedText: null,
      language: "en",
      confidenceScore: 0.9,
      wordCount: 4,
      durationMs: 500,
      source: "mock",
      status: "completed",
      versionNumber: 1,
      errorDetails: null,
      metadata: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await engine.startInterview(idea.id);
    const next = await engine.submitAnswer(idea.id, "Knowledge workers who context-switch a lot.");
    expect(next.turn.progress).toBeGreaterThan(0);

    const state = await engine.getState(idea.id);
    expect(state.conversation?.messages.some((m) => m.role === "user")).toBe(true);
  });
});
