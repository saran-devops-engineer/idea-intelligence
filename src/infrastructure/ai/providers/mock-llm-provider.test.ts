import { describe, expect, it } from "vitest";
import { MockLlmProvider } from "@/infrastructure/ai/providers/mock-llm-provider";

describe("MockLlmProvider", () => {
  it("returns schema-valid interview JSON", async () => {
    const provider = new MockLlmProvider();
    const result = await provider.chat(
      [
        { role: "system", content: "interview" },
        {
          role: "user",
          content:
            "Voice transcript: A productivity overlay idea\nInterview depth: standard (max 6 questions, 6 remaining).",
        },
      ],
      { json: true },
    );

    const parsed = JSON.parse(result.content) as {
      done: boolean;
      question: string;
      progress: number;
    };
    expect(parsed.done).toBe(false);
    expect(parsed.question.length).toBeGreaterThan(0);
    expect(parsed.progress).toBeGreaterThan(0);
  });
});
