import { describe, expect, it } from "vitest";
import {
  ideaSchema,
  appSettingsSchema,
  transcriptSchema,
  interviewTurnSchema,
} from "@/domain/schemas";
import { DEFAULT_SETTINGS } from "@/domain/entities/settings";
import { SEED_IDEAS, SEED_TRANSCRIPTS } from "@/data/seed/fixtures";

describe("ideaSchema", () => {
  it("accepts seed ideas", () => {
    for (const idea of SEED_IDEAS) {
      expect(ideaSchema.safeParse(idea).success).toBe(true);
    }
  });

  it("rejects missing title", () => {
    const [first] = SEED_IDEAS;
    const result = ideaSchema.safeParse({ ...first, title: "" });
    expect(result.success).toBe(false);
  });
});

describe("transcriptSchema", () => {
  it("accepts seed transcripts with rawText", () => {
    for (const transcript of SEED_TRANSCRIPTS) {
      expect(transcriptSchema.safeParse(transcript).success).toBe(true);
    }
  });
});

describe("interviewTurnSchema", () => {
  it("accepts valid interview turn JSON", () => {
    const result = interviewTurnSchema.safeParse({
      done: false,
      question: "Who is this for?",
      progress: 35,
      rationale: "Audience unclear",
      missingSlots: ["audience"],
    });
    expect(result.success).toBe(true);
  });
});

describe("appSettingsSchema", () => {
  it("accepts default settings", () => {
    expect(appSettingsSchema.safeParse(DEFAULT_SETTINGS).success).toBe(true);
  });
});
