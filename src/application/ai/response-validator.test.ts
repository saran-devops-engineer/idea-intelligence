import { describe, expect, it } from "vitest";
import { validateInterviewTurn } from "@/application/ai/response-validator";

describe("response-validator", () => {
  it("parses valid interview JSON", () => {
    const raw = JSON.stringify({
      done: false,
      question: "Who experiences this problem?",
      progress: 30,
      rationale: "Audience unclear",
      missingSlots: ["audience"],
    });
    const turn = validateInterviewTurn(raw);
    expect(turn.question).toContain("Who");
  });

  it("rejects malformed JSON", () => {
    expect(() => validateInterviewTurn("not json")).toThrow();
  });

  it("strips markdown code fences", () => {
    const raw =
      '```json\n{"done":true,"question":"","progress":100,"rationale":"done","missingSlots":[]}\n```';
    const turn = validateInterviewTurn(raw);
    expect(turn.done).toBe(true);
  });
});
