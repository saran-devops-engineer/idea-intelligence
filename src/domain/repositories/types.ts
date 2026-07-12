import type { Idea, IdeaCategory, IdeaDocument, IdeaStatus } from "@/domain/entities/idea";
import type { AppSettings } from "@/domain/entities/settings";

export interface IdeaFilters {
  query?: string;
  tags?: string[];
  category?: IdeaCategory;
  favoritesOnly?: boolean;
  status?: IdeaStatus;
  fromDate?: string;
  toDate?: string;
}

export interface IdeaRepository {
  getAll(): Promise<Idea[]>;
  getById(id: string): Promise<Idea | undefined>;
  getRecent(limit?: number): Promise<Idea[]>;
  getDrafts(): Promise<Idea[]>;
  getToday(): Promise<Idea[]>;
  create(idea: Idea): Promise<Idea>;
  update(id: string, patch: Partial<Idea>): Promise<Idea>;
  delete(id: string): Promise<void>;
  search(filters: IdeaFilters): Promise<Idea[]>;
  count(): Promise<number>;
  replaceAll(ideas: Idea[]): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<AppSettings>;
  save(settings: AppSettings): Promise<void>;
}

export interface AudioRepository {
  save(key: string, blob: Blob): Promise<void>;
  get(key: string): Promise<Blob | undefined>;
  delete(key: string): Promise<void>;
}

export type { Idea, IdeaDocument, AppSettings };
