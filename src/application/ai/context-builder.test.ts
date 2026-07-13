import { describe, expect, it } from "vitest";
import { ContextBuilder } from "@/application/ai/context-builder";
import { DEFAULT_SETTINGS } from "@/domain/entities/settings";
import { SEED_IDEAS, SEED_TRANSCRIPTS } from "@/data/seed/fixtures";

describe("ContextBuilder", () => {
  const builder = new ContextBuilder();

  it("includes transcript and system prompt in messages", () => {
    const idea = SEED_IDEAS[0]!;
    const transcript = SEED_TRANSCRIPTS[0]!;
    const messages = builder.buildInterviewMessages({
      idea,
      transcript,
      conversation: null,
      settings: DEFAULT_SETTINGS,
      tags: [],
    });

    expect(messages[0]?.role).toBe("system");
    expect(messages.some((m) => m.content.includes(transcript.text))).toBe(true);
  });

  it("includes conversation history", () => {
    const idea = SEED_IDEAS[0]!;
    const messages = builder.buildInterviewMessages({
      idea,
      transcript: SEED_TRANSCRIPTS[0]!,
      conversation: {
        id: "c1",
        sessionId: "c1",
        ideaId: idea.id,
        messages: [
          {
            id: "m1",
            role: "assistant",
            content: "What problem are you solving?",
            createdAt: new Date().toISOString(),
          },
        ],
        progress: 20,
        isComplete: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      settings: DEFAULT_SETTINGS,
      tags: [],
    });

    expect(messages.some((m) => m.content.includes("What problem"))).toBe(true);
  });
});
