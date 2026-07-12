import Dexie, { type EntityTable } from "dexie";
import type { Idea } from "@/domain/entities/idea";
import type { AppSettings } from "@/domain/entities/settings";

export interface SettingsRow {
  id: "app";
  value: AppSettings;
}

export interface AudioRow {
  key: string;
  blob: Blob;
  createdAt: string;
}

export class IdeaIntelligenceDB extends Dexie {
  ideas!: EntityTable<Idea, "id">;
  settings!: EntityTable<SettingsRow, "id">;
  audio!: EntityTable<AudioRow, "key">;

  constructor() {
    super("idea-intelligence");
    this.version(1).stores({
      ideas: "id, status, category, isFavorite, createdAt, updatedAt, completedAt",
      settings: "id",
      audio: "key, createdAt",
    });
  }
}

export const db = new IdeaIntelligenceDB();
