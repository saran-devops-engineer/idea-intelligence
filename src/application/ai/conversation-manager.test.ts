import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { ConversationManager } from "@/application/ai/conversation-manager";
import { logger } from "@/infrastructure/logging/console-logger";

describe("ConversationManager", () => {
  let database: IdeaIntelligenceDB;

  beforeEach(async () => {
    database = createDatabase(`conv-${crypto.randomUUID()}`);
    await database.open();
  });

  afterEach(async () => {
    await database.delete();
  });

  it("creates and resumes a session", async () => {
    const storage = createDexieUnitOfWork(database);
    const manager = new ConversationManager(storage, logger);
    const session = await manager.ensureSession("idea-1");
    expect(session.messages).toHaveLength(0);

    const loaded = await manager.getByIdeaId("idea-1");
    expect(loaded?.id).toBe(session.id);
  });

  it("appends messages and updates progress", async () => {
    const storage = createDexieUnitOfWork(database);
    const manager = new ConversationManager(storage, logger);
    const session = await manager.ensureSession("idea-2");
    const withQuestion = await manager.appendMessage(session, "assistant", "What problem?");
    expect(withQuestion.messages).toHaveLength(1);

    const completed = await manager.updateProgress(withQuestion, 100, true);
    expect(completed.isComplete).toBe(true);
    expect(completed.progress).toBe(100);
  });
});
