"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mic } from "lucide-react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/dialog";
import { LoadingIndicator, ErrorState } from "@/components/ui/feedback";
import { Typography } from "@/components/ui/typography";
import { RECORDING_STATUS_LABELS } from "@/domain/entities/recording";
import { createApplicationServices } from "@/application/services";
import { getAppContainer } from "@/infrastructure/di/container";
import { HtmlAudioPlaybackEngine } from "@/infrastructure/recording/playback-service";
import { isRecordingSupported } from "@/infrastructure/recording/mime-support";
import { SessionStorageRecordingRepository } from "@/infrastructure/recording/recording-repository";
import { AudioLevelMeter } from "@/features/recording/components/audio-level-meter";
import { RecordTimer } from "@/features/recording/components/record-timer";
import { RecordControls } from "@/features/recording/components/record-controls";
import { PlaybackControls } from "@/features/recording/components/playback-controls";
import { PermissionDeniedPanel } from "@/features/recording/components/permission-denied-panel";
import { triggerHaptic } from "@/features/recording/utils";
import { useRecordingSession } from "@/features/recording/hooks/use-recording-session";
import { APP_ROUTES } from "@/constants/navigation";
import { TranscriptionStatusBadge } from "@/features/transcription/components/transcription-status-badge";

export function RecordScreen() {
  const router = useRouter();
  const services = useMemo(() => createApplicationServices(getAppContainer()), []);
  const repository = useMemo(() => new SessionStorageRecordingRepository(), []);
  const playbackRef = useRef(new HtmlAudioPlaybackEngine());

  const {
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
  } = useRecordingSession({ services, repository });

  const [playing, setPlaying] = useState(false);
  const [playheadMs, setPlayheadMs] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const supported = isRecordingSupported();
  const isReview =
    session.status === "stopped" ||
    session.status === "playback" ||
    session.status === "playback_paused" ||
    session.status === "playback_finished";

  useEffect(() => {
    void init();
    void repository.cleanupAbandoned(24 * 60 * 60 * 1000);
    const playback = playbackRef.current;
    return () => {
      playback.dispose();
    };
  }, [init, repository]);

  useEffect(() => {
    if (session.blob && isReview) {
      playbackRef.current.load(session.blob);
      const offEnded = playbackRef.current.onEnded(() => setPlaying(false));
      const offTime = playbackRef.current.onTimeUpdate((ms) => setPlayheadMs(ms));
      return () => {
        offEnded();
        offTime();
      };
    }
  }, [session.blob, isReview]);

  const handleStart = useCallback(async () => {
    triggerHaptic();
    await start();
  }, [start]);

  const handleStop = useCallback(async () => {
    triggerHaptic([10, 30, 10]);
    await stop();
  }, [stop]);

  const handleCommit = useCallback(async () => {
    const result = await commit();
    if (result) {
      triggerHaptic();
      await services.transcription.enqueueAfterRecording({
        ideaId: result.idea.id,
        attachmentId: result.attachment.id,
      });
      router.push(APP_ROUTES.home);
    }
  }, [commit, router, services.transcription]);

  if (!supported) {
    return (
      <>
        <AppHeader />
        <PermissionDeniedPanel state="unsupported" onRetry={() => window.location.reload()} />
      </>
    );
  }

  if (
    permission !== "granted" &&
    session.status !== "recording" &&
    session.status !== "paused" &&
    session.status !== "stopped"
  ) {
    return (
      <>
        <AppHeader />
        <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4">
          {session.status === "requesting_permission" ? (
            <LoadingIndicator label="Checking microphone" />
          ) : (
            <PermissionDeniedPanel state={permission} onRetry={() => void init()} />
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader />
      <main className="flex min-h-[60vh] flex-col items-center gap-8 py-4">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full bg-[color-mix(in_srgb,var(--primary)_15%,transparent)]"
            animate={{
              scale: session.status === "recording" ? [1, 1.08, 1] : 1,
              opacity: session.status === "recording" ? [0.5, 0.9, 0.5] : 0.4,
            }}
            transition={{ repeat: session.status === "recording" ? Infinity : 0, duration: 1.6 }}
          />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-lg)]">
            <Mic className="h-10 w-10" aria-hidden />
          </div>
        </div>

        <div className="text-center">
          <Typography variant="heading">{RECORDING_STATUS_LABELS[session.status]}</Typography>
          <Typography variant="body" className="mt-2 max-w-xs text-[var(--muted)]">
            {isReview ? "Listen, then save or retry." : "One tap to capture a thought."}
          </Typography>
        </div>

        <Card className="w-full max-w-sm">
          <CardContent className="space-y-4 py-4">
            <RecordTimer ms={session.durationMs} />
            <AudioLevelMeter level={level} active={session.status === "recording"} />
          </CardContent>
        </Card>

        {error ? (
          <ErrorState
            title="Recording issue"
            description={error}
            action={<Button onClick={retry}>Try again</Button>}
          />
        ) : null}

        <RecordControls
          status={session.status}
          onStart={handleStart}
          onPause={() => void pause()}
          onResume={() => void resume()}
          onStop={handleStop}
          onCancel={() => setConfirmDiscard(true)}
          onRetry={retry}
          onDelete={() => setConfirmDelete(true)}
          disabled={busy}
        />

        {isReview && session.blob ? (
          <>
            <PlaybackControls
              playing={playing}
              currentMs={playheadMs}
              durationMs={session.durationMs}
              onPlay={async () => {
                await playbackRef.current.play();
                setPlaying(true);
              }}
              onPause={() => {
                playbackRef.current.pause();
                setPlaying(false);
              }}
              onStop={() => {
                playbackRef.current.stop();
                setPlaying(false);
                setPlayheadMs(0);
              }}
            />
            <Button
              size="lg"
              className="w-full max-w-sm"
              onClick={() => void handleCommit()}
              disabled={busy}
            >
              Use recording
            </Button>
            {session.ideaId ? (
              <div className="w-full max-w-sm">
                <TranscriptionStatusBadge ideaId={session.ideaId} showRetry />
              </div>
            ) : null}
          </>
        ) : null}
      </main>

      <ConfirmationDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          void discard();
          setConfirmDelete(false);
        }}
        title="Delete recording?"
        description="This cannot be undone."
        confirmLabel="Delete"
        destructive
      />

      <ConfirmationDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          void cancel();
          setConfirmDiscard(false);
        }}
        title="Discard recording?"
        description="Your current recording will be lost."
        confirmLabel="Discard"
        destructive
      />
    </>
  );
}
