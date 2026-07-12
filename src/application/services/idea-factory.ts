import { nanoid } from "nanoid";
import {
  createEmptyDocument,
  type Idea,
  type IdeaCategory,
  type IdeaStatus,
} from "@/domain/entities/idea";
import type { ExportBundle } from "@/domain/schemas/idea";
import { exportBundleSchema } from "@/domain/schemas/idea";
import type { AppSettings } from "@/domain/entities/settings";

export function createIdea(partial?: Partial<Idea>): Idea {
  const now = new Date().toISOString();
  return {
    id: nanoid(),
    status: "draft",
    category: "other",
    isFavorite: false,
    transcript: "",
    interview: [],
    document: createEmptyDocument(),
    relatedIdeas: [],
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export function buildExportBundle(ideas: Idea[], settings?: AppSettings): ExportBundle {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    ideas,
    settings,
  };
}

export function parseImportBundle(raw: unknown): ExportBundle {
  return exportBundleSchema.parse(raw);
}

export function inferCategory(tags: string[] = [], text = ""): IdeaCategory {
  const hay = `${tags.join(" ")} ${text}`.toLowerCase();
  if (/(saas|business|revenue|market)/.test(hay)) return "business";
  if (/(api|architecture|code|technical|infra)/.test(hay)) return "technical";
  if (/(research|study|experiment)/.test(hay)) return "research";
  if (/(habit|personal|life|health)/.test(hay)) return "personal";
  if (/(product|app|ux|mvp)/.test(hay)) return "product";
  return "other";
}

export function isTerminalStatus(status: IdeaStatus): boolean {
  return status === "complete";
}
