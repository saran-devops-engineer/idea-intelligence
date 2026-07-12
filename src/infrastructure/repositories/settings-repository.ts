import { DEFAULT_SETTINGS, type AppSettings } from "@/domain/entities/settings";
import type { SettingsRepository } from "@/domain/repositories/types";
import { db } from "@/infrastructure/db/dexie";

export class DexieSettingsRepository implements SettingsRepository {
  async get(): Promise<AppSettings> {
    const row = await db.settings.get("app");
    return row?.value ?? { ...DEFAULT_SETTINGS };
  }

  async save(settings: AppSettings): Promise<void> {
    await db.settings.put({ id: "app", value: settings });
  }
}

export const settingsRepository = new DexieSettingsRepository();
