"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { TranscriptionStatusView } from "@/application/speech/transcription-service";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { onConnectivityChange } from "@/application/speech/connectivity";

const EMPTY_STATUS: TranscriptionStatusView = {
  status: "none",
  message: null,
  canRetry: false,
  jobId: null,
  transcriptPreview: null,
};

export function useTranscriptionStatus(ideaId: string | null) {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const [status, setStatus] = useState<TranscriptionStatusView>(EMPTY_STATUS);
  const [loading, setLoading] = useState(() => Boolean(ideaId));

  const refresh = useCallback(async () => {
    if (!ideaId) {
      setStatus(EMPTY_STATUS);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const next = await services.transcription.getStatusForIdea(ideaId);
      setStatus(next);
    } finally {
      setLoading(false);
    }
  }, [ideaId, services.transcription]);

  useEffect(() => {
    if (!ideaId) return;

    let cancelled = false;
    void (async () => {
      try {
        const next = await services.transcription.getStatusForIdea(ideaId);
        if (!cancelled) setStatus(next);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ideaId, services.transcription]);

  return {
    status: ideaId ? status : EMPTY_STATUS,
    loading: ideaId ? loading : false,
    refresh,
  };
}

export function useTranscriptionQueueProcessor() {
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);

  useEffect(() => {
    void services.transcription.processPendingQueue();
    return onConnectivityChange((online) => {
      if (online) void services.transcription.processPendingQueue();
    });
  }, [services.transcription]);
}
