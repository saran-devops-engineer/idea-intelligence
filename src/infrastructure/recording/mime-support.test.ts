import { describe, expect, it } from "vitest";
import {
  buildRecordingFileName,
  selectAudioMimeType,
} from "@/infrastructure/recording/mime-support";

describe("mime support", () => {
  it("selects first supported mime", () => {
    const result = selectAudioMimeType((mime) => mime.includes("webm"));
    expect(result.mimeType).toContain("webm");
    expect(result.extension).toBe("webm");
  });

  it("builds deterministic file names", () => {
    const name = buildRecordingFileName("webm", new Date("2026-07-12T12:00:00.000Z"));
    expect(name).toMatch(/^recording-.*\.webm$/);
  });
});
