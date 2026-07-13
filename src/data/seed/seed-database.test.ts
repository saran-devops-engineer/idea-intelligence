import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { seedDatabase } from "@/data/seed/seed-database";
import { SEED_IDEAS } from "@/data/seed/fixtures";

describe("seedDatabase", () => {
  let database: IdeaIntelligenceDB;

  beforeEach(() => {
    database = createDatabase(`seed-${crypto.randomUUID()}`);
  });

  afterEach(async () => {
    await database.delete();
  });

  it("populates all core stores", async () => {
    const storage = createDexieUnitOfWork(database);
    const counts = await seedDatabase({ database, storage, force: true });
    expect(counts.ideas).toBe(SEED_IDEAS.length);
    expect(counts.tags).toBeGreaterThan(0);
    expect(counts.categories).toBeGreaterThan(0);
    expect(counts.transcripts).toBeGreaterThan(0);
    expect(counts.analyses).toBeGreaterThan(0);
  });

  it("skips when data exists without force", async () => {
    const storage = createDexieUnitOfWork(database);
    await seedDatabase({ database, storage, force: true });
    const counts = await seedDatabase({ database, storage });
    expect(counts.ideas).toBe(SEED_IDEAS.length);
  });
});
