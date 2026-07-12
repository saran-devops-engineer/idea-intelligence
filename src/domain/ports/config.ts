export interface PublicAppConfig {
  appName: string;
  appVersion: string;
  appUrl: string;
}

export interface ServerSecretsConfig {
  openaiApiKey: string | undefined;
  geminiApiKey: string | undefined;
  anthropicApiKey: string | undefined;
}

export interface ConfigService {
  getPublicConfig(): PublicAppConfig;
  getServerSecrets(): ServerSecretsConfig;
}
