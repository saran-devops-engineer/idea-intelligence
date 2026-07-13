import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import type { StorageUnitOfWork } from "@/domain/ports/repositories";
import type { Logger } from "@/domain/ports/logger";
import type { ProviderRegistry } from "@/infrastructure/ai/provider-registry";
import type { IdeaId } from "@/domain/types/ids";
import { KnowledgeCompiler } from "@/application/knowledge/knowledge-compiler";

export class KnowledgeService {
  private readonly compiler: KnowledgeCompiler;

  constructor(storage: StorageUnitOfWork, logger: Logger, providers: ProviderRegistry) {
    this.compiler = new KnowledgeCompiler(storage, logger, providers);
    this.storage = storage;
  }

  private readonly storage: StorageUnitOfWork;

  generate(ideaId: IdeaId, options?: { regenerate?: boolean }) {
    return this.compiler.compile(ideaId, {
      regenerate: options?.regenerate,
      runQualityReview: true,
    });
  }

  saveEdits(ideaId: IdeaId, document: KnowledgeDocument) {
    return this.compiler.saveManualEdits(ideaId, document);
  }

  async getDocument(ideaId: IdeaId) {
    const [analysis, versions, idea, transcript, conversation] = await Promise.all([
      this.storage.analyses.getByIdeaId(ideaId),
      this.compiler.listVersions(ideaId),
      this.storage.ideas.getById(ideaId),
      this.storage.transcripts.getByIdeaId(ideaId),
      this.storage.conversations.getByIdeaId(ideaId),
    ]);
    return { analysis, versions, idea, transcript, conversation };
  }

  listVersions(ideaId: IdeaId) {
    return this.compiler.listVersions(ideaId);
  }
}
