import { describe, expect, it } from "vitest";
import { average, clamp, cosineSimilarity, formatDuration } from "@/lib/utils";
import { createIdea, inferCategory, parseImportBundle } from "@/application/services/idea-factory";
import { keywordSearch } from "@/application/services/search-service";
import { SAMPLE_IDEAS } from "@/data/sample-ideas";

describe("utils", () => {
  it("formats duration", () => {
    expect(formatDuration(65)).toBe("01:05");
  });

  it("computes cosine similarity", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });

  it("clamps and averages", () => {
    expect(clamp(12, 0, 10)).toBe(10);
    expect(average([2, 4, 6])).toBe(4);
  });
});

describe("idea factory", () => {
  it("creates ideas with defaults", () => {
    const idea = createIdea();
    expect(idea.id).toBeTruthy();
    expect(idea.status).toBe("draft");
  });

  it("infers categories", () => {
    expect(inferCategory(["saas"], "revenue model")).toBe("business");
    expect(inferCategory(["api"], "architecture notes")).toBe("technical");
  });

  it("parses export bundles", () => {
    const bundle = parseImportBundle({
      version: 1,
      exportedAt: new Date().toISOString(),
      ideas: SAMPLE_IDEAS,
    });
    expect(bundle.ideas).toHaveLength(2);
  });
});

describe("search", () => {
  it("finds conceptually related keyword matches", () => {
    const results = keywordSearch(SAMPLE_IDEAS, "reminder");
    expect(results.some((r) => r.idea.document.title === "Contextual Task Overlay")).toBe(true);
  });
});
