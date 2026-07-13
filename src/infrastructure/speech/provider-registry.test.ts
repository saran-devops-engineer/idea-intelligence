import { describe, expect, it } from "vitest";
import { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import { MockSpeechProvider } from "@/infrastructure/speech/mock-speech-provider";
import { requiresServerProxy } from "@/infrastructure/speech/provider-source-map";

describe("ProviderRegistry", () => {
  it("resolves mock speech provider", async () => {
    const registry = new ProviderRegistry();
    const provider = registry.getSpeech("mock");
    expect(provider.id).toBe("mock");
    const result = await provider.transcribe(new Blob(["x"], { type: "audio/webm" }));
    expect(result.rawText.length).toBeGreaterThan(0);
  });

  it("allows registering custom providers", () => {
    const registry = new ProviderRegistry();
    registry.registerSpeech(new MockSpeechProvider());
    expect(registry.getSpeech("mock").id).toBe("mock");
  });
});

describe("provider-source-map", () => {
  it("flags server-only providers", () => {
    expect(requiresServerProxy("openai-whisper")).toBe(true);
    expect(requiresServerProxy("mock")).toBe(false);
  });
});
