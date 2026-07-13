"use client";

import { useCallback, useRef, useState } from "react";
import type { RecordingSession } from "@/domain/entities/recording";
import type { PermissionState, RecordingRepository } from "@/domain/ports/recording";
import type { ApplicationServices } from "@/application/services";
import type { CommitRecordingResult } from "@/application/services/recording-session-service";
import { MediaRecorderEngine } from "@/infrastructure/recording/media-recorder-engine";
import { transition } from "@/infrastructure/recording/recording-state-machine";

const IDLE_SESSION: RecordingSession = {
  id: "pending",
  ideaId: null,
  attachmentId: null,
  status: "idle",
  mimeType: null,
  durationMs: 0,
  fileName: null,
  sampleRate: null,
  blob: null,
  errorMessage: null,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
};

interface UseRecordingSessionOptions {
  services: ApplicationServices;
  repository: RecordingRepository;
}

export function useRecordingSession({ services, repository }: UseRecordingSessionOptions) {
  const engineRef = useRef<MediaRecorderEngine | null>(null);
  const ideaIdRef = useRef<string | null>(null);
  const [session, setSession] = useState<RecordingSession>(IDLE_SESSION);
  const [level, setLevel] = useState(0);
  const [permission, setPermission] = useState<PermissionState>("unknown");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ensureEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new MediaRecorderEngine(
        {
          onStateChange: (s) => setSession({ ...s }),
          onLevel: (sample) => setLevel(sample.level),
          onError: (msg) => setError(msg),
        },
        { repository },
      );
      setSession(engineRef.current.getSession());
    }
    return engineRef.current;
  }, [repository]);

  const init = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const engine = ensureEngine();
      const state = await engine.requestPermission();
      setPermission(state);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to initialize");
    } finally {
      setBusy(false);
    }
  }, [ensureEngine]);

  const run = useCallback(
    async (fn: (engine: MediaRecorderEngine) => Promise<unknown>) => {
      const engine = ensureEngine();
      setBusy(true);
      setError(null);
      try {
        await fn(engine);
        setSession({ ...engine.getSession() });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Recording action failed");
        setSession({ ...engine.getSession() });
      } finally {
        setBusy(false);
      }
    },
    [ensureEngine],
  );

  const start = useCallback(async () => {
    await run(async (engine) => {
      const draft = await services.recording.ensureDraftIdea(engine.getSession());
      ideaIdRef.current = draft.id;
      await engine.start();
    });
  }, [run, services.recording]);

  const pause = useCallback(() => run((e) => e.pause()), [run]);
  const resume = useCallback(() => run((e) => e.resume()), [run]);
  const stop = useCallback(() => run((e) => e.stop()), [run]);
  const cancel = useCallback(() => run((e) => e.cancel()), [run]);

  const retry = useCallback(async () => {
    setError(null);
    setLevel(0);
    await run(async (engine) => {
      await engine.reset();
      if (ideaIdRef.current) await services.recording.discardDraft(ideaIdRef.current);
      ideaIdRef.current = null;
    });
  }, [run, services.recording]);

  const commit = useCallback(async (): Promise<CommitRecordingResult | null> => {
    const engine = ensureEngine();
    const current = engine.getSession();
    if (!current.blob) return null;

    setBusy(true);
    setError(null);
    try {
      setSession({ ...current, status: transition(current.status, "saving") });
      const result = await services.recording.commitRecording(current, current.blob);
      await repository.clearActiveSession();
      ideaIdRef.current = result.idea.id;
      setSession({
        ...engine.getSession(),
        status: "saved",
        attachmentId: result.attachment.id,
        ideaId: result.idea.id,
      });
      return result;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setSession({ ...engine.getSession() });
      return null;
    } finally {
      setBusy(false);
    }
  }, [ensureEngine, repository, services.recording]);

  const discard = useCallback(async () => {
    await run(async (engine) => {
      await engine.cancel();
      if (ideaIdRef.current) await services.recording.discardDraft(ideaIdRef.current);
      ideaIdRef.current = null;
    });
  }, [run, services.recording]);

  return {
    session,
    level,
    permission,
    busy,
    error,
    init,
    start,
    pause,
    resume,
    stop,
    cancel,
    retry,
    commit,
    discard,
    dispose: () => engineRef.current?.dispose(),
  };
}
