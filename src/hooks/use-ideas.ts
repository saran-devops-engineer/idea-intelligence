"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { ideaRepository } from "@/infrastructure/repositories/idea-repository";
import { settingsRepository } from "@/infrastructure/repositories/settings-repository";
import { audioRepository } from "@/infrastructure/repositories/audio-repository";
import { createIdea, inferCategory } from "@/application/services/idea-factory";
import { findRelatedIdeas } from "@/application/services/idea-ai-service";
import { hybridSearch } from "@/application/services/search-service";
import type { Idea, IdeaDocument, InterviewMessage } from "@/domain/entities/idea";
import type { AppSettings } from "@/domain/entities/settings";
import type { IdeaFilters } from "@/domain/repositories/types";
import { nanoid } from "nanoid";

export function useIdeas() {
  return useLiveQuery(() => ideaRepository.getRecent(50), []) ?? [];
}

export function useTodayIdeas() {
  return useLiveQuery(() => ideaRepository.getToday(), []) ?? [];
}

export function useDrafts() {
  return useLiveQuery(() => ideaRepository.getDrafts(), []) ?? [];
}

export function useIdea(id: string) {
  return useLiveQuery(() => ideaRepository.getById(id), [id]);
}

export function useSettings() {
  return useLiveQuery(() => settingsRepository.get(), []) ?? null;
}

export function useStats() {
  return (
    useLiveQuery(async () => {
      const all = await ideaRepository.getAll();
      const complete = all.filter((i) => i.status === "complete");
      const favorites = all.filter((i) => i.isFavorite);
      const avgScore =
        complete.length === 0
          ? 0
          : complete.reduce((s, i) => s + (i.document.scores?.overall ?? 0), 0) / complete.length;
      return {
        total: all.length,
        complete: complete.length,
        drafts: all.length - complete.length,
        favorites: favorites.length,
        avgScore,
      };
    }, []) ?? { total: 0, complete: 0, drafts: 0, favorites: 0, avgScore: 0 }
  );
}

export async function saveSettings(settings: AppSettings) {
  await settingsRepository.save(settings);
}

export async function createRecordingIdea(): Promise<Idea> {
  const idea = createIdea({ status: "recording" });
  return ideaRepository.create(idea);
}

export async function persistRecording(ideaId: string, blob: Blob, transcript: string) {
  const audioKey = `audio-${ideaId}`;
  await audioRepository.save(audioKey, blob);
  return ideaRepository.update(ideaId, {
    status: "interviewing",
    transcript,
    audioBlobKey: audioKey,
  });
}

export async function appendInterviewMessage(
  ideaId: string,
  role: InterviewMessage["role"],
  content: string,
) {
  const idea = await ideaRepository.getById(ideaId);
  if (!idea) throw new Error("Idea not found");
  const message: InterviewMessage = {
    id: nanoid(),
    role,
    content,
    createdAt: new Date().toISOString(),
  };
  return ideaRepository.update(ideaId, {
    interview: [...idea.interview, message],
    status: "interviewing",
  });
}

export async function finalizeIdea(
  ideaId: string,
  document: IdeaDocument,
  embedding?: number[],
) {
  const all = await ideaRepository.getAll();
  const idea = await ideaRepository.getById(ideaId);
  if (!idea) throw new Error("Idea not found");

  const next: Idea = {
    ...idea,
    status: "complete",
    document,
    embedding,
    category: inferCategory(document.tags, `${document.title} ${document.problemStatement}`),
    completedAt: new Date().toISOString(),
    relatedIdeas: [],
  };
  next.relatedIdeas = findRelatedIdeas(next, all);
  return ideaRepository.update(ideaId, next);
}

export async function updateIdeaDocument(ideaId: string, document: Partial<IdeaDocument>) {
  const idea = await ideaRepository.getById(ideaId);
  if (!idea) throw new Error("Idea not found");
  return ideaRepository.update(ideaId, {
    document: { ...idea.document, ...document },
  });
}

export async function toggleFavorite(ideaId: string) {
  const idea = await ideaRepository.getById(ideaId);
  if (!idea) throw new Error("Idea not found");
  return ideaRepository.update(ideaId, { isFavorite: !idea.isFavorite });
}

export async function deleteIdea(ideaId: string) {
  const idea = await ideaRepository.getById(ideaId);
  if (idea?.audioBlobKey) await audioRepository.delete(idea.audioBlobKey);
  await ideaRepository.delete(ideaId);
}

export function useFilteredIdeas(filters: IdeaFilters) {
  const ideas = useLiveQuery(() => ideaRepository.getAll(), []) ?? [];
  return hybridSearch(ideas, filters.query ?? "", filters);
}

export { ideaRepository, settingsRepository };
