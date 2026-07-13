"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { KnowledgeDocument } from "@/domain/entities/knowledge-document";
import type { KnowledgeVersion } from "@/domain/entities/knowledge-document";
import type { Idea } from "@/domain/entities/idea";
import type { Conversation } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AIAnalysis } from "@/domain/entities/ai-analysis";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { assertDatabaseReady } from "@/infrastructure/db/dexie";
import { userMessageFor } from "@/domain/errors/app-error";

export type KnowledgeViewMode = "read" | "edit";

interface KnowledgeDocumentState {
  loading: boolean;
  generating: boolean;
  saving: boolean;
  error: string | null;
  idea: Idea | null;
  transcript: Transcript | null;
  conversation: Conversation | null;
  analysis: AIAnalysis | null;
  document: KnowledgeDocument | null;
  versions: KnowledgeVersion[];
  mode: KnowledgeViewMode;
}

export function useKnowledgeDocument(ideaId: string) {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [state, setState] = useState<KnowledgeDocumentState>({
    loading: true,
    generating: false,
    saving: false,
    error: null,
    idea: null,
    transcript: null,
    conversation: null,
    analysis: null,
    document: null,
    versions: [],
    mode: "read",
  });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      await assertDatabaseReady();
      const bundle = await services.knowledge.getDocument(ideaId);
      setState((s) => ({
        ...s,
        loading: false,
        idea: bundle.idea ?? null,
        transcript: bundle.transcript ?? null,
        conversation: bundle.conversation ?? null,
        analysis: bundle.analysis ?? null,
        document: bundle.analysis?.document ?? null,
        versions: bundle.versions,
      }));
    } catch (error) {
      setState((s) => ({
        ...s,
        loading: false,
        error: userMessageFor(error),
      }));
    }
  }, [ideaId, services.knowledge]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const generate = useCallback(
    async (regenerate = false) => {
      setState((s) => ({ ...s, generating: true, error: null }));
      try {
        const result = await services.knowledge.generate(ideaId, { regenerate });
        setState((s) => ({
          ...s,
          generating: false,
          analysis: result.analysis,
          document: result.document,
          mode: "read",
        }));
        await refresh();
      } catch (error) {
        setState((s) => ({
          ...s,
          generating: false,
          error: userMessageFor(error),
        }));
      }
    },
    [ideaId, refresh, services.knowledge],
  );

  const saveEdits = useCallback(async () => {
    if (!state.document) return;
    setState((s) => ({ ...s, saving: true, error: null }));
    try {
      const result = await services.knowledge.saveEdits(ideaId, state.document);
      setState((s) => ({
        ...s,
        saving: false,
        analysis: result.analysis,
        document: result.document,
        mode: "read",
      }));
      await refresh();
    } catch (error) {
      setState((s) => ({
        ...s,
        saving: false,
        error: userMessageFor(error),
      }));
    }
  }, [ideaId, refresh, services.knowledge, state.document]);

  const setMode = useCallback((mode: KnowledgeViewMode) => {
    setState((s) => ({ ...s, mode }));
  }, []);

  const updateDocument = useCallback((patch: Partial<KnowledgeDocument>) => {
    setState((s) => ({
      ...s,
      document: s.document ? { ...s.document, ...patch } : s.document,
    }));
  }, []);

  const updateField = useCallback(
    <K extends keyof KnowledgeDocument>(key: K, value: KnowledgeDocument[K]) => {
      setState((s) => ({
        ...s,
        document: s.document ? { ...s.document, [key]: value } : s.document,
      }));
    },
    [],
  );

  const canGenerate =
    Boolean(state.conversation?.isComplete) &&
    Boolean(state.transcript?.text || state.transcript?.rawText);

  const needsGeneration = canGenerate && !state.document;

  return {
    ...state,
    canGenerate,
    needsGeneration,
    refresh,
    generate,
    saveEdits,
    setMode,
    updateDocument,
    updateField,
  };
}
