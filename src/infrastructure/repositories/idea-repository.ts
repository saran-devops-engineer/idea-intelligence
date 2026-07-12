import type { Idea } from "@/domain/entities/idea";
import type { IdeaFilters, IdeaRepository } from "@/domain/repositories/types";
import { db } from "@/infrastructure/db/dexie";

function startOfTodayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export class DexieIdeaRepository implements IdeaRepository {
  async getAll(): Promise<Idea[]> {
    return db.ideas.orderBy("updatedAt").reverse().toArray();
  }

  async getById(id: string): Promise<Idea | undefined> {
    return db.ideas.get(id);
  }

  async getRecent(limit = 20): Promise<Idea[]> {
    return db.ideas.orderBy("updatedAt").reverse().limit(limit).toArray();
  }

  async getDrafts(): Promise<Idea[]> {
    return db.ideas
      .where("status")
      .anyOf(["recording", "transcribing", "interviewing", "generating", "draft"])
      .reverse()
      .sortBy("updatedAt");
  }

  async getToday(): Promise<Idea[]> {
    const start = startOfTodayIso();
    return db.ideas.where("createdAt").aboveOrEqual(start).reverse().sortBy("createdAt");
  }

  async create(idea: Idea): Promise<Idea> {
    await db.ideas.add(idea);
    return idea;
  }

  async update(id: string, patch: Partial<Idea>): Promise<Idea> {
    const existing = await db.ideas.get(id);
    if (!existing) {
      throw new Error(`Idea not found: ${id}`);
    }
    const next: Idea = {
      ...existing,
      ...patch,
      id,
      updatedAt: new Date().toISOString(),
    };
    await db.ideas.put(next);
    return next;
  }

  async delete(id: string): Promise<void> {
    await db.ideas.delete(id);
  }

  async search(filters: IdeaFilters): Promise<Idea[]> {
    let ideas = await this.getAll();

    if (filters.favoritesOnly) {
      ideas = ideas.filter((i) => i.isFavorite);
    }
    if (filters.category) {
      ideas = ideas.filter((i) => i.category === filters.category);
    }
    if (filters.status) {
      ideas = ideas.filter((i) => i.status === filters.status);
    }
    if (filters.tags?.length) {
      ideas = ideas.filter((i) =>
        filters.tags!.every((tag) => (i.document.tags ?? []).includes(tag)),
      );
    }
    if (filters.fromDate) {
      ideas = ideas.filter((i) => i.createdAt >= filters.fromDate!);
    }
    if (filters.toDate) {
      ideas = ideas.filter((i) => i.createdAt <= filters.toDate!);
    }
    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      ideas = ideas.filter((i) => {
        const haystack = [
          i.document.title,
          i.document.oneLineSummary,
          i.document.problemStatement,
          i.document.proposedSolution,
          i.transcript,
          ...(i.document.tags ?? []),
          ...(i.document.keywords ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    return ideas;
  }

  async count(): Promise<number> {
    return db.ideas.count();
  }

  async replaceAll(ideas: Idea[]): Promise<void> {
    await db.transaction("rw", db.ideas, async () => {
      await db.ideas.clear();
      if (ideas.length > 0) {
        await db.ideas.bulkAdd(ideas);
      }
    });
  }
}

export const ideaRepository = new DexieIdeaRepository();
