import { nanoid } from "nanoid";
import type { Idea } from "@/domain/entities/idea";
import type { VersionHistory } from "@/domain/entities/version-history";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { IdeaId } from "@/domain/types/ids";
import { ideaSchema } from "@/domain/schemas";
import { StorageError } from "@/domain/errors/storage-error";
import { nowIso, parseEntity } from "@/application/services/storage-utils";

export class IdeaStorageService {
  constructor(
    private readonly storage: StorageUnitOfWork,
    private readonly logger: Logger,
  ) {}

  async create(input: Omit<Idea, "createdAt" | "updatedAt" | "lastViewedAt">): Promise<Idea> {
    const timestamp = nowIso();
    const idea = parseEntity(
      ideaSchema,
      {
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
        lastViewedAt: null,
      },
      "Idea",
    );

    await this.storage.ideas.upsert(idea);
    this.logger.info("idea.created", { id: idea.id });
    return idea;
  }

  async save(idea: Idea): Promise<Idea> {
    const parsed = parseEntity(ideaSchema, { ...idea, updatedAt: nowIso() }, "Idea");
    await this.storage.ideas.upsert(parsed);
    return parsed;
  }

  async getById(id: IdeaId): Promise<Idea | undefined> {
    const idea = await this.storage.ideas.getById(id);
    if (!idea) return undefined;
    return parseEntity(ideaSchema, idea, "Idea");
  }

  async markViewed(id: IdeaId): Promise<void> {
    const idea = await this.getById(id);
    if (!idea) throw new StorageError("not_found", `Idea ${id} not found.`);
    await this.save({ ...idea, lastViewedAt: nowIso() });
  }

  async setFavorite(id: IdeaId, favorite: boolean): Promise<Idea> {
    const idea = await this.getById(id);
    if (!idea) throw new StorageError("not_found", `Idea ${id} not found.`);
    return this.save({ ...idea, isFavorite: favorite });
  }

  async setPinned(id: IdeaId, pinned: boolean): Promise<Idea> {
    const idea = await this.getById(id);
    if (!idea) throw new StorageError("not_found", `Idea ${id} not found.`);
    return this.save({ ...idea, isPinned: pinned });
  }

  async archive(id: IdeaId): Promise<Idea> {
    const idea = await this.getById(id);
    if (!idea) throw new StorageError("not_found", `Idea ${id} not found.`);
    return this.save({ ...idea, isArchived: true, isPinned: false });
  }

  async restore(id: IdeaId): Promise<Idea> {
    const idea = await this.getById(id);
    if (!idea) throw new StorageError("not_found", `Idea ${id} not found.`);
    return this.save({ ...idea, isArchived: false });
  }

  async delete(id: IdeaId): Promise<void> {
    const idea = await this.getById(id);
    if (!idea) return;
    await this.storage.ideas.delete(id);
    this.logger.info("idea.deleted", { id });
  }

  async snapshotVersion(
    idea: Idea,
    label: string,
    changeType: VersionHistory["changeType"],
  ): Promise<VersionHistory> {
    const versionNumber = (await this.storage.versions.getLatestVersionNumber(idea.id)) + 1;
    const entry: VersionHistory = {
      id: nanoid(),
      ideaId: idea.id,
      versionNumber,
      changeType,
      label,
      snapshotJson: JSON.stringify(idea),
      createdAt: nowIso(),
    };
    await this.storage.versions.append(entry);
    return entry;
  }
}
