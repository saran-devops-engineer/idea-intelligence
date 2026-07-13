import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import { DEFAULT_SETTINGS } from "@/domain/entities/settings";
import {
  SEED_ANALYSES,
  SEED_CATEGORIES,
  SEED_CONVERSATIONS,
  SEED_IDEAS,
  SEED_TAGS,
  SEED_TRANSCRIPTS,
} from "@/data/seed/fixtures";
import { assertDatabaseReady } from "@/infrastructure/db/dexie";
import { inspectDatabase } from "@/infrastructure/db/migrations";
import { createDatabase, type IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { resetDatabase } from "@/infrastructure/db/migrations";
import { logger as defaultLogger } from "@/infrastructure/logging/console-logger";

export interface SeedOptions {
  force?: boolean;
  database?: IdeaIntelligenceDB;
  storage?: StorageUnitOfWork;
  logger?: Logger;
}

export async function seedDatabase(options: SeedOptions = {}): Promise<Record<string, number>> {
  const database = options.database ?? createDatabase(`seed-${Date.now()}`);
  await assertDatabaseReady(database);

  const storage = options.storage ?? createDexieUnitOfWork(database);
  const log = options.logger ?? defaultLogger;

  const existing = await storage.ideas.count();
  if (existing > 0 && !options.force) {
    log.info("seed.skipped", { reason: "database_not_empty", existing });
    return inspectDatabase(database);
  }

  if (options.force && existing > 0) {
    await storage.ideas.getAll({ includeArchived: true }).then(async (ideas) => {
      await Promise.all(ideas.map((i) => storage.ideas.delete(i.id)));
    });
  }

  await storage.settings.save(DEFAULT_SETTINGS);

  for (const category of SEED_CATEGORIES) await storage.categories.upsert(category);
  for (const tag of SEED_TAGS) await storage.tags.upsert(tag);
  for (const idea of SEED_IDEAS) await storage.ideas.upsert(idea);
  for (const transcript of SEED_TRANSCRIPTS) await storage.transcripts.upsert(transcript);
  for (const analysis of SEED_ANALYSES) {
    await storage.analyses.upsert(analysis);
    await storage.knowledgeVersions.append({
      id: `${analysis.id}-v1`,
      ideaId: analysis.ideaId,
      analysisId: analysis.id,
      versionNumber: 1,
      changeType: "ai_generate",
      label: "Seed data",
      document: analysis.document,
      createdAt: analysis.createdAt,
    });
  }
  for (const conversation of SEED_CONVERSATIONS) await storage.conversations.upsert(conversation);

  const counts = await inspectDatabase(database);
  log.info("seed.completed", counts);
  return counts;
}

export async function seedProductionDatabase(
  storage: StorageUnitOfWork,
  options?: { force?: boolean; logger?: Logger },
): Promise<boolean> {
  const count = await storage.ideas.count();
  if (count > 0 && !options?.force) return false;
  if (options?.force && count > 0) {
    const ideas = await storage.ideas.getAll({ includeArchived: true });
    await Promise.all(ideas.map((i) => storage.ideas.delete(i.id)));
  }

  const log = options?.logger ?? defaultLogger;
  await storage.settings.save(DEFAULT_SETTINGS);
  for (const category of SEED_CATEGORIES) await storage.categories.upsert(category);
  for (const tag of SEED_TAGS) await storage.tags.upsert(tag);
  for (const idea of SEED_IDEAS) await storage.ideas.upsert(idea);
  for (const transcript of SEED_TRANSCRIPTS) await storage.transcripts.upsert(transcript);
  for (const analysis of SEED_ANALYSES) {
    await storage.analyses.upsert(analysis);
    await storage.knowledgeVersions.append({
      id: `${analysis.id}-v1`,
      ideaId: analysis.ideaId,
      analysisId: analysis.id,
      versionNumber: 1,
      changeType: "ai_generate",
      label: "Seed data",
      document: analysis.document,
      createdAt: analysis.createdAt,
    });
  }
  for (const conversation of SEED_CONVERSATIONS) await storage.conversations.upsert(conversation);
  log.info("seed.production.completed");
  return true;
}

export async function resetAndSeed(storage: StorageUnitOfWork): Promise<void> {
  await resetDatabase();
  await seedProductionDatabase(storage, { force: true });
}

export { SEED_SUGGESTED_ACTIONS } from "@/data/seed/fixtures";
