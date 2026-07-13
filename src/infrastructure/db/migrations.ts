import Dexie from "dexie";
import type { IdeaIntelligenceDB } from "@/infrastructure/db/dexie";
import { DB_NAME } from "@/infrastructure/db/dexie";

/** Migration registry — bump DB_VERSION in dexie.ts when adding upgrades. */
export const MIGRATION_LOG = [
  { version: 1, summary: "Initial normalized schema (10 stores)." },
  {
    version: 2,
    summary:
      "Add lastViewedAt, transcript rawText, conversation sessionId, version metadata, settings language/export.",
  },
  {
    version: 3,
    summary:
      "Extend attachment metadata for audio recordings (fileName, duration, status, nullable ideaId).",
  },
  {
    version: 4,
    summary:
      "Speech-to-text: extended transcripts, transcription queue, transcript version history.",
  },
  {
    version: 5,
    summary: "AI telemetry logs store (token/cost/latency diagnostics).",
  },
  {
    version: 6,
    summary:
      "Knowledge version history: structured KnowledgeDocument snapshots, legacy analysis migration.",
  },
] as const;

export async function resetDatabase(name = DB_NAME): Promise<void> {
  await Dexie.delete(name);
}

export async function inspectDatabase(
  database: IdeaIntelligenceDB,
): Promise<Record<string, number>> {
  const [
    ideas,
    conversations,
    transcripts,
    analyses,
    tags,
    categories,
    versions,
    attachments,
    queue,
    transcriptVersions,
    aiLogs,
    knowledgeVersions,
  ] = await Promise.all([
    database.ideas.count(),
    database.conversations.count(),
    database.transcripts.count(),
    database.analyses.count(),
    database.tags.count(),
    database.categories.count(),
    database.versions.count(),
    database.attachmentMeta.count(),
    database.transcriptionQueue.count(),
    database.transcriptVersions.count(),
    database.aiLogs.count(),
    database.knowledgeVersions.count(),
  ]);

  return {
    ideas,
    conversations,
    transcripts,
    analyses,
    tags,
    categories,
    versions,
    attachments,
    transcriptionQueue: queue,
    transcriptVersions,
    aiLogs,
    knowledgeVersions,
  };
}
