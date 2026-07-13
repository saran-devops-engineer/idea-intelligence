import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { configService } from "@/infrastructure/config/env-config";
import { MockLlmProvider } from "@/infrastructure/ai/providers/mock-llm-provider";
import { OpenAILlmProvider } from "@/infrastructure/ai/providers/openai-llm-provider";
import { StubLlmProvider } from "@/infrastructure/ai/providers/stub-llm-provider";

export function createServerLlmRegistry(): ProviderRegistry {
  const registry = new ProviderRegistry({ includeClientOnly: false });
  const secrets = configService.getServerSecrets();

  registry.registerLlm(new MockLlmProvider());

  if (secrets.openaiApiKey) {
    registry.registerLlm(new OpenAILlmProvider(secrets.openaiApiKey));
  }

  registry.registerLlm(new StubLlmProvider("anthropic", "claude-3-5-sonnet"));
  registry.registerLlm(new StubLlmProvider("gemini", "gemini-1.5-flash"));
  registry.registerLlm(new StubLlmProvider("ollama", "llama3"));

  return registry;
}

export const SERVER_LLM_PROVIDERS = new Set(["openai", "anthropic", "gemini", "ollama"]);

export function requiresServerLlmProxy(providerId: string): boolean {
  return SERVER_LLM_PROVIDERS.has(providerId);
}
