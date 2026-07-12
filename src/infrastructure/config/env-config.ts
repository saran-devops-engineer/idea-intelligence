import type { ConfigService, PublicAppConfig, ServerSecretsConfig } from "@/domain/ports/config";

function readPublic(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
}

export class EnvConfigService implements ConfigService {
  getPublicConfig(): PublicAppConfig {
    return {
      appName: readPublic("NEXT_PUBLIC_APP_NAME", "Idea Intelligence"),
      appVersion: readPublic("NEXT_PUBLIC_APP_VERSION", "1.0.0"),
      appUrl: readPublic("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
    };
  }

  getServerSecrets(): ServerSecretsConfig {
    return {
      openaiApiKey: process.env.OPENAI_API_KEY || undefined,
      geminiApiKey: process.env.GEMINI_API_KEY || undefined,
      anthropicApiKey: process.env.ANTHROPIC_API_KEY || undefined,
    };
  }
}

export const configService = new EnvConfigService();
