import type { Idea } from "@/domain/entities/idea";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import type { Category } from "@/domain/entities/taxonomy";
import type { Tag } from "@/domain/entities/taxonomy";
import type { Transcript } from "@/domain/entities/transcript";
import type { IdeaCardView, IdeaDetailView, ShellStatsView } from "@/domain/read-models/idea-views";
import type { IdeaId } from "@/domain/types/ids";
import { compositeAnalysisScore, formatRelativeTime } from "@/application/services/storage-utils";

export function buildIdeaCardView(
  idea: Idea,
  analysis: AIAnalysis | undefined,
  tags: Tag[],
  category: Category | null,
): IdeaCardView {
  const tagMap = new Map(tags.map((t) => [t.id, t.name]));
  const primaryTagId = idea.tagIds[0];
  const tag = primaryTagId ? (tagMap.get(primaryTagId) ?? "general") : "general";

  return {
    id: idea.id,
    title: idea.title,
    summary: idea.summary,
    status: idea.status,
    score: analysis ? compositeAnalysisScore(analysis.scores) : 0,
    tag,
    tagIds: idea.tagIds,
    categoryName: category?.name ?? null,
    updatedAt: idea.updatedAt,
    updatedAtLabel: formatRelativeTime(idea.updatedAt),
    favorite: idea.isFavorite,
    pinned: idea.isPinned,
    archived: idea.isArchived,
  };
}

export function buildIdeaDetailView(
  idea: Idea,
  analysis: AIAnalysis | undefined,
  transcript: Transcript | undefined,
  tags: Tag[],
  category: Category | null,
): IdeaDetailView {
  const card = buildIdeaCardView(idea, analysis, tags, category);
  return {
    ...card,
    transcript: transcript?.text ?? null,
    rawTranscript: transcript?.rawText ?? null,
    confidenceScore: analysis?.document.confidenceScore ?? null,
    aiScore: analysis?.document.completenessScore ?? null,
    lastViewedAt: idea.lastViewedAt,
  };
}

export function buildShellStats(
  ideas: Idea[],
  analyses: AIAnalysis[],
  favorites: Idea[],
): ShellStatsView {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayIso = todayStart.toISOString();

  const analysisByIdea = new Map(analyses.map((a) => [a.ideaId, a]));
  const scores = ideas
    .map((idea) => analysisByIdea.get(idea.id))
    .filter((a): a is AIAnalysis => Boolean(a))
    .map((a) => compositeAnalysisScore(a.scores));

  return {
    total: ideas.length,
    today: ideas.filter((i) => i.createdAt >= todayIso).length,
    avgScore: scores.length ? scores.reduce((s, v) => s + v, 0) / scores.length : 0,
    favorites: favorites.length,
  };
}

export function indexAnalysesByIdeaId(analyses: AIAnalysis[]): Map<IdeaId, AIAnalysis> {
  return new Map(analyses.map((a) => [a.ideaId, a]));
}
