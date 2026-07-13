import type { IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { db, assertDatabaseReady } from "@/infrastructure/db/dexie";
import { inspectDatabase, resetDatabase, MIGRATION_LOG } from "@/infrastructure/db/migrations";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { seedProductionDatabase } from "@/data/seed/seed-database";
import { isRecordingSupported, selectAudioMimeType } from "@/infrastructure/recording/mime-support";

/** Development-only IndexedDB utilities — not for production UI. */
export interface DevStorageTools {
  inspect: () => Promise<Record<string, number>>;
  seed: (force?: boolean) => Promise<boolean>;
  reset: () => Promise<void>;
  resetAndSeed: () => Promise<void>;
  migrations: typeof MIGRATION_LOG;
  recording: {
    isSupported: () => boolean;
    preferredMime: () => ReturnType<typeof selectAudioMimeType>;
  };
}

export function createDevStorageTools(database: IdeaIntelligenceDB = db): DevStorageTools {
  const storage = createDexieUnitOfWork(database);

  return {
    migrations: MIGRATION_LOG,
    inspect: async () => {
      await assertDatabaseReady(database);
      return inspectDatabase(database);
    },
    seed: (force = false) => seedProductionDatabase(storage, { force }),
    reset: async () => {
      await resetDatabase(database.name);
    },
    resetAndSeed: async () => {
      await resetDatabase(database.name);
      await assertDatabaseReady(database);
      await seedProductionDatabase(createDexieUnitOfWork(database), { force: true });
    },
    recording: {
      isSupported: isRecordingSupported,
      preferredMime: selectAudioMimeType,
    },
  };
}

declare global {
  interface Window {
    __II_DEV__?: DevStorageTools;
  }
}

/** Attach dev tools to window in development builds. */
export function registerDevStorageTools(database: IdeaIntelligenceDB = db): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV !== "development") return;
  window.__II_DEV__ = createDevStorageTools(database);
}
