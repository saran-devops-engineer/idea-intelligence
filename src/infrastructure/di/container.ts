import type { ConfigService } from "@/domain/ports/config";
import type { Logger } from "@/domain/ports/logger";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import { createApplicationServices, type ApplicationServices } from "@/application/services";
import { configService } from "@/infrastructure/config/env-config";
import { logger } from "@/infrastructure/logging/console-logger";
import { createDexieUnitOfWork } from "@/infrastructure/repositories/dexie-repositories";
import { providerRegistry, type ProviderRegistry } from "@/infrastructure/ai/provider-registry";

export interface AppContainer {
  config: ConfigService;
  logger: Logger;
  storage: StorageUnitOfWork;
  providers: ProviderRegistry;
}

export interface AppContainerWithServices extends AppContainer {
  services: ApplicationServices;
}

let container: AppContainer | null = null;

/** Lightweight composition root — swap implementations in tests. */
export function createAppContainer(overrides?: Partial<AppContainer>): AppContainer {
  return {
    config: overrides?.config ?? configService,
    logger: overrides?.logger ?? logger,
    storage: overrides?.storage ?? createDexieUnitOfWork(),
    providers: overrides?.providers ?? providerRegistry,
  };
}

export function getAppContainer(): AppContainer {
  if (!container) {
    container = createAppContainer();
  }
  return container;
}

export function getApplicationServices(): ApplicationServices {
  return createApplicationServices(getAppContainer());
}

export function resetAppContainer(): void {
  container = null;
}
