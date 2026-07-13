import { describe, expect, it } from "vitest";
import { isRetryableError, mapProviderError } from "@/infrastructure/speech/speech-error-mapper";
import { AppError } from "@/domain/errors/app-error";

describe("speech-error-mapper", () => {
  it("maps rate limit responses", () => {
    const error = mapProviderError({ status: 429, message: "slow down" }, "openai-whisper");
    expect(error.code).toBe("rate_limit");
  });

  it("maps invalid api key responses", () => {
    const error = mapProviderError({ status: 401, message: "invalid api key" }, "openai-whisper");
    expect(error.code).toBe("invalid_api_key");
  });

  it("identifies retryable errors", () => {
    expect(isRetryableError("network")).toBe(true);
    expect(isRetryableError("validation")).toBe(false);
  });

  it("preserves AppError instances", () => {
    const original = new AppError("transcription", "boom");
    expect(mapProviderError(original, "mock")).toBe(original);
  });
});
