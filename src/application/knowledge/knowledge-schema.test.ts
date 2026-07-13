import { describe, expect, it } from "vitest";
import { buildMockKnowledgeDocument } from "@/infrastructure/ai/providers/mock-knowledge-builder";
import {
  knowledgeDocumentSchema,
  knowledgeVersionSchema,
  qualityReviewSchema,
} from "@/domain/schemas";
import {
  formatFieldValue,
  parseStringArrayInput,
  sectionToCopyText,
  KNOWLEDGE_SECTIONS,
} from "@/features/knowledge/knowledge-sections";

describe("knowledgeDocumentSchema", () => {
  it("accepts mock-generated documents", () => {
    const doc = buildMockKnowledgeDocument({
      transcript: "A voice app for founders",
      interview: [{ role: "user", content: "Founders on walks" }],
      ideaTitle: "Walk capture",
    });
    expect(knowledgeDocumentSchema.safeParse(doc).success).toBe(true);
  });

  it("rejects documents missing required title", () => {
    const doc = buildMockKnowledgeDocument({
      transcript: "test",
      interview: [],
    });
    expect(knowledgeDocumentSchema.safeParse({ ...doc, title: "" }).success).toBe(false);
  });
});

describe("knowledgeVersionSchema", () => {
  it("accepts valid version snapshots", () => {
    const doc = buildMockKnowledgeDocument({
      transcript: "test",
      interview: [],
    });
    const result = knowledgeVersionSchema.safeParse({
      id: "kv-1",
      ideaId: "idea-1",
      analysisId: "analysis-1",
      versionNumber: 1,
      changeType: "ai_generate",
      label: "AI generation",
      document: doc,
      createdAt: new Date().toISOString(),
    });
    expect(result.success).toBe(true);
  });
});

describe("qualityReviewSchema", () => {
  it("accepts review payload with improved document", () => {
    const doc = buildMockKnowledgeDocument({
      transcript: "test",
      interview: [],
    });
    const result = qualityReviewSchema.safeParse({
      consistencyIssues: [],
      missingSections: [],
      contradictions: [],
      weakReasoning: [],
      ambiguity: [],
      improvedDocument: doc,
      reviewNotes: "Looks good.",
    });
    expect(result.success).toBe(true);
  });
});

describe("knowledge section helpers", () => {
  it("formats array values for display", () => {
    expect(formatFieldValue(["a", "b"])).toBe("a\nb");
  });

  it("parses multiline string arrays", () => {
    expect(parseStringArrayInput("one\ntwo\n\nthree")).toEqual(["one", "two", "three"]);
  });

  it("builds copy text for a section", () => {
    const doc = buildMockKnowledgeDocument({
      transcript: "Overlay reminders",
      interview: [{ role: "user", content: "Developers" }],
      ideaTitle: "Overlay",
    });
    const section = KNOWLEDGE_SECTIONS.find((s) => s.id === "identity")!;
    const text = sectionToCopyText(section, doc);
    expect(text).toContain("## Identity");
    expect(text).toContain("Overlay");
  });
});
