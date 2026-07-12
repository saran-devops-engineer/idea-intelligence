import Fuse from "fuse.js";
import type { Idea } from "@/domain/entities/idea";
import type { IdeaFilters } from "@/domain/repositories/types";
import { cosineSimilarity } from "@/lib/utils";
import { ideaToEmbeddingText } from "@/application/services/idea-ai-service";
import type { LlmProvider } from "@/domain/providers/ai";

export interface SearchResult {
  idea: Idea;
  score: number;
  mode: "semantic" | "keyword" | "filter";
}

export async function semanticSearch(params: {
  ideas: Idea[];
  query: string;
  llm?: LlmProvider;
  limit?: number;
}): Promise<SearchResult[]> {
  const { ideas, query, llm, limit = 30 } = params;
  const q = query.trim();
  if (!q) return ideas.slice(0, limit).map((idea) => ({ idea, score: 1, mode: "filter" as const }));

  const complete = ideas.filter((i) => i.status === "complete");

  if (llm?.embed) {
    const withEmbeddings = complete.filter((i) => i.embedding && i.embedding.length > 0);
    if (withEmbeddings.length > 0) {
      const [queryVec] = await llm.embed([q]);
      if (queryVec) {
        return withEmbeddings
          .map((idea) => ({
            idea,
            score: cosineSimilarity(queryVec, idea.embedding!),
            mode: "semantic" as const,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);
      }
    }
  }

  return keywordSearch(complete, q, limit);
}

export function keywordSearch(ideas: Idea[], query: string, limit = 30): SearchResult[] {
  const fuse = new Fuse(ideas, {
    includeScore: true,
    threshold: 0.4,
    keys: [
      { name: "document.title", weight: 0.3 },
      { name: "document.oneLineSummary", weight: 0.2 },
      { name: "document.problemStatement", weight: 0.15 },
      { name: "document.proposedSolution", weight: 0.15 },
      { name: "document.tags", weight: 0.1 },
      { name: "document.keywords", weight: 0.05 },
      { name: "transcript", weight: 0.05 },
    ],
  });

  return fuse
    .search(query)
    .slice(0, limit)
    .map((r) => ({
      idea: r.item,
      score: 1 - (r.score ?? 0),
      mode: "keyword" as const,
    }));
}

export function applyFilters(ideas: Idea[], filters: IdeaFilters): Idea[] {
  return ideas.filter((i) => {
    if (filters.favoritesOnly && !i.isFavorite) return false;
    if (filters.category && i.category !== filters.category) return false;
    if (filters.status && i.status !== filters.status) return false;
    if (filters.tags?.length) {
      const tags = i.document.tags ?? [];
      if (!filters.tags.every((t) => tags.includes(t))) return false;
    }
    if (filters.fromDate && i.createdAt < filters.fromDate) return false;
    if (filters.toDate && i.createdAt > filters.toDate) return false;
    return true;
  });
}

export function hybridSearch(ideas: Idea[], query: string, filters: IdeaFilters): SearchResult[] {
  const filtered = applyFilters(ideas, filters);
  if (!query.trim()) {
    return filtered.map((idea) => ({ idea, score: 1, mode: "filter" as const }));
  }
  return keywordSearch(filtered, query);
}

export { ideaToEmbeddingText };
