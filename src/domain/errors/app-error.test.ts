import { describe, expect, it } from "vitest";
import { AppError, toAppError, userMessageFor } from "@/domain/errors/app-error";
import { DEFAULT_SETTINGS } from "@/domain/entities/settings";
import { cn } from "@/lib/utils";

describe("AppError", () => {
  it("preserves AppError instances", () => {
    const error = new AppError("validation", "bad");
    expect(toAppError(error)).toBe(error);
  });

  it("wraps unknown errors", () => {
    const error = toAppError(new Error("boom"), "network");
    expect(error.code).toBe("network");
    expect(error.message).toBe("boom");
  });

  it("maps user-facing messages", () => {
    expect(userMessageFor(new AppError("empty_transcript", "x"))).toContain("empty");
  });
});

describe("settings defaults", () => {
  it("uses safe defaults", () => {
    expect(DEFAULT_SETTINGS.theme).toBe("system");
    expect(DEFAULT_SETTINGS.llmProvider).toBe("openai");
  });
});

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("px-2", "px-4")).toContain("px-4");
  });
});
