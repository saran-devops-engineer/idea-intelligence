import type { AppSettings } from "@/domain/entities/settings";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import { appSettingsSchema } from "@/domain/schemas";
import { parseEntity } from "@/application/services/storage-utils";

export class SettingsStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async get(): Promise<AppSettings> {
    const settings = await this.storage.settings.get();
    return parseEntity(appSettingsSchema, settings, "AppSettings");
  }

  async save(settings: AppSettings): Promise<AppSettings> {
    const parsed = parseEntity(appSettingsSchema, settings, "AppSettings");
    await this.storage.settings.save(parsed);
    this.logger.info("settings.saved");
    return parsed;
  }
}
