"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Conversation } from "@/domain/entities/conversation";
import type { Idea } from "@/domain/entities/idea";
import type { Transcript } from "@/domain/entities/transcript";
import type { InterviewTurn } from "@/domain/schemas/interview";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { assertDatabaseReady } from "@/infrastructure/db/dexie";
import { userMessageFor } from "@/domain/errors/app-error";

interface InterviewSessionState {
  loading: boolean;
  thinking: boolean;
  error: string | null;
  idea: Idea | null;
  transcript: Transcript | null;
  conversation: Conversation | null;
  pendingQuestion: string | null;
  progress: number;
  isComplete: boolean;
}

export function useInterviewSession(ideaId: string) {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [state, setState] = useState<InterviewSessionState>({
    loading: true,
    thinking: false,
    error: null,
    idea: null,
    transcript: null,
    conversation: null,
    pendingQuestion: null,
    progress: 0,
    isComplete: false,
  });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      await assertDatabaseReady();
      const bundle = await services.interview.getState(ideaId);
      const lastAssistant = [...(bundle.conversation?.messages ?? [])]
        .reverse()
        .find((m) => m.role === "assistant");

      setState({
        loading: false,
        thinking: false,
        error: null,
        idea: bundle.idea ?? null,
        transcript: bundle.transcript ?? null,
        conversation: bundle.conversation ?? null,
        pendingQuestion: bundle.conversation?.isComplete ? null : (lastAssistant?.content ?? null),
        progress: bundle.conversation?.progress ?? 0,
        isComplete: bundle.conversation?.isComplete ?? false,
      });
    } catch (error) {
      setState((s) => ({
        ...s,
        loading: false,
        error: userMessageFor(error),
      }));
    }
  }, [ideaId, services.interview]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const start = useCallback(async () => {
    setState((s) => ({ ...s, thinking: true, error: null }));
    try {
      const result = await services.interview.startInterview(ideaId);
      applyTurn(result.turn);
      await refresh();
    } catch (error) {
      setState((s) => ({ ...s, thinking: false, error: userMessageFor(error) }));
    }
  }, [ideaId, refresh, services.interview]);

  const submit = useCallback(
    async (answer: string) => {
      setState((s) => ({ ...s, thinking: true, error: null }));
      try {
        const result = await services.interview.submitAnswer(ideaId, answer);
        applyTurn(result.turn);
        await refresh();
      } catch (error) {
        setState((s) => ({ ...s, thinking: false, error: userMessageFor(error) }));
      }
    },
    [ideaId, refresh, services.interview],
  );

  const retry = useCallback(async () => {
    setState((s) => ({ ...s, thinking: true, error: null }));
    try {
      const result = await services.interview.retryLastTurn(ideaId);
      applyTurn(result.turn);
      await refresh();
    } catch (error) {
      setState((s) => ({ ...s, thinking: false, error: userMessageFor(error) }));
    }
  }, [ideaId, refresh, services.interview]);

  const cancel = useCallback(async () => {
    await services.interview.cancelInterview(ideaId);
    await refresh();
  }, [ideaId, refresh, services.interview]);

  function applyTurn(turn: InterviewTurn) {
    setState((s) => ({
      ...s,
      thinking: false,
      pendingQuestion: turn.done ? null : turn.question,
      progress: turn.progress,
      isComplete: turn.done,
    }));
  }

  return {
    ...state,
    start,
    submit,
    retry,
    cancel,
    refresh,
  };
}
