import type { IdeaCardView, ShellStatsView } from "@/domain/read-models/idea-views";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { IdeaId } from "@/domain/types/ids";
import {
  buildIdeaCardView,
  buildIdeaDetailView,
  buildShellStats,
  indexAnalysesByIdeaId,
} from "@/application/read-models/idea-assembler";

/** Read-only queries for UI shells — no business rules beyond assembly. */
export class IdeaQueryService {
  constructor(private readonly storage: StorageUnitOfWork) {}

  private async loadTagsAndCategories() {
    const [tags, categories] = await Promise.all([
      this.storage.tags.getAll(),
      this.storage.categories.getAll(),
    ]);
    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    return { tags, categoryMap };
  }

  async listRecent(limit = 10): Promise<IdeaCardView[]> {
    const [ideas, analyses, { tags, categoryMap }] = await Promise.all([
      this.storage.ideas.getRecent(limit),
      this.storage.analyses.getAll(),
      this.loadTagsAndCategories(),
    ]);
    const analysisMap = indexAnalysesByIdeaId(analyses);
    const tagList = tags;

    return ideas.map((idea) =>
      buildIdeaCardView(
        idea,
        analysisMap.get(idea.id),
        tagList,
        idea.categoryId ? (categoryMap.get(idea.categoryId) ?? null) : null,
      ),
    );
  }

  async listFavorites(): Promise<IdeaCardView[]> {
    const [ideas, analyses, { tags, categoryMap }] = await Promise.all([
      this.storage.ideas.getFavorites(),
      this.storage.analyses.getAll(),
      this.loadTagsAndCategories(),
    ]);
    const analysisMap = indexAnalysesByIdeaId(analyses);

    return ideas.map((idea) =>
      buildIdeaCardView(
        idea,
        analysisMap.get(idea.id),
        tags,
        idea.categoryId ? (categoryMap.get(idea.categoryId) ?? null) : null,
      ),
    );
  }

  async listLibrary(options?: {
    pinnedOnly?: boolean;
    archivedOnly?: boolean;
  }): Promise<IdeaCardView[]> {
    let ideas;
    if (options?.archivedOnly) {
      ideas = await this.storage.ideas.getArchived();
    } else if (options?.pinnedOnly) {
      ideas = await this.storage.ideas.getPinned();
    } else {
      ideas = await this.storage.ideas.getAll();
    }

    const [analyses, { tags, categoryMap }] = await Promise.all([
      this.storage.analyses.getAll(),
      this.loadTagsAndCategories(),
    ]);
    const analysisMap = indexAnalysesByIdeaId(analyses);

    return ideas.map((idea) =>
      buildIdeaCardView(
        idea,
        analysisMap.get(idea.id),
        tags,
        idea.categoryId ? (categoryMap.get(idea.categoryId) ?? null) : null,
      ),
    );
  }

  async searchCards(query: string, filterTag?: string): Promise<IdeaCardView[]> {
    const cards = await this.listLibrary();
    const q = query.trim().toLowerCase();

    return cards.filter((card) => {
      const matchesQuery =
        !q ||
        card.title.toLowerCase().includes(q) ||
        card.summary.toLowerCase().includes(q) ||
        card.tag.toLowerCase().includes(q);
      const matchesFilter =
        !filterTag ||
        filterTag === "All" ||
        (filterTag === "Favorites" && card.favorite) ||
        card.tag.toLowerCase() === filterTag.toLowerCase();
      return matchesQuery && matchesFilter;
    });
  }

  async getStats(): Promise<ShellStatsView> {
    const [ideas, analyses, favorites] = await Promise.all([
      this.storage.ideas.getAll(),
      this.storage.analyses.getAll(),
      this.storage.ideas.getFavorites(),
    ]);
    return buildShellStats(ideas, analyses, favorites);
  }

  async getDetail(id: IdeaId) {
    const idea = await this.storage.ideas.getById(id);
    if (!idea) return undefined;

    const [analysis, transcript, tags, categories] = await Promise.all([
      this.storage.analyses.getByIdeaId(id),
      this.storage.transcripts.getByIdeaId(id),
      this.storage.tags.getByIds(idea.tagIds),
      idea.categoryId
        ? this.storage.categories.getById(idea.categoryId)
        : Promise.resolve(undefined),
    ]);

    return buildIdeaDetailView(idea, analysis, transcript, tags, categories ?? null);
  }
}
