import { describe, expect, it } from "vitest";
import { formatDuration } from "@/features/recording/utils";

describe("formatDuration", () => {
  it("formats mm:ss", () => {
    expect(formatDuration(65_000)).toBe("01:05");
    expect(formatDuration(0)).toBe("00:00");
  });
});
