import { describe, expect, it } from "vitest";
import { countWords, normalizeTranscript } from "@/application/speech/transcript-normalizer";

describe("normalizeTranscript", () => {
  it("removes repeated filler words", () => {
    const raw = "um so like I think um we need a better overlay";
    expect(normalizeTranscript(raw)).toBe("I think we need a better overlay.");
  });

  it("preserves intent without rewriting meaning", () => {
    const raw = "voice notes should become structured documents";
    expect(normalizeTranscript(raw)).toBe("Voice notes should become structured documents.");
  });

  it("handles empty input", () => {
    expect(normalizeTranscript("   ")).toBe("");
  });

  it("counts words", () => {
    expect(countWords("one two three")).toBe(3);
  });
});
