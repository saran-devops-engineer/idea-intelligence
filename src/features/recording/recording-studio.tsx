"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, Square, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/feedback";
import { useAudioRecorder, formatDuration } from "@/hooks/use-audio-recorder";
import { createRecordingIdea, persistRecording } from "@/hooks/use-ideas";
import { useApp } from "@/providers/app-provider";

export function RecordingStudio() {
  const router = useRouter();
  const { settings } = useApp();
  const recorder = useAudioRecorder();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    void recorder.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function finish() {
    try {
      setBusy(true);
      setStatus("Saving recording…");
      const blob = await recorder.stop();
      if (!blob) throw new Error("No audio captured");

      const idea = await createRecordingIdea();
      setStatus("Transcribing…");

      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      form.append(
        "provider",
        settings.offlineMode ? "mock" : settings.speechProvider,
      );

      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Transcription failed");

      const transcript = data.text?.trim() || "";
      if (!transcript) throw new Error("Empty transcript");

      await persistRecording(idea.id, blob, transcript);
      router.replace(`/interview/${idea.id}`);
    } catch (e) {
      setBusy(false);
      setStatus(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  function cancel() {
    recorder.cancel();
    router.replace("/");
  }

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-8 px-4">
      <div className="text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-400">Recording</p>
        <p className="mt-2 font-mono text-5xl font-semibold tabular-nums tracking-tight">
          {formatDuration(recorder.duration)}
        </p>
      </div>

      <div className="relative flex h-40 w-40 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full bg-blue-500/15"
          animate={
            recorder.state === "recording"
              ? { scale: [1, 1.18, 1], opacity: [0.5, 0.2, 0.5] }
              : { scale: 1, opacity: 0.25 }
          }
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute inset-4 rounded-full bg-blue-500/20"
          animate={
            recorder.state === "recording"
              ? { scale: [1, 1.1, 1] }
              : { scale: 1 }
          }
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        />
        <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl">
          <div className="h-8 w-8 rounded-full bg-white/90" />
        </div>
      </div>

      <div className="flex h-16 w-full max-w-sm items-end justify-center gap-1">
        {recorder.levels.map((level, i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-full bg-blue-500/80"
            animate={{ height: 8 + level * 48 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          />
        ))}
      </div>

      {recorder.error || status ? (
        <p className="text-center text-sm text-zinc-500">{recorder.error || status}</p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={cancel} disabled={busy} aria-label="Cancel">
          <X className="h-5 w-5" />
        </Button>
        {recorder.state === "recording" ? (
          <Button variant="secondary" size="lg" onClick={recorder.pause} disabled={busy}>
            <Pause className="h-5 w-5" /> Pause
          </Button>
        ) : (
          <Button variant="secondary" size="lg" onClick={recorder.resume} disabled={busy}>
            <Play className="h-5 w-5" /> Resume
          </Button>
        )}
        <Button size="lg" onClick={() => void finish()} disabled={busy || recorder.duration < 1}>
          {busy ? <Spinner /> : <Square className="h-4 w-4 fill-current" />}
          Finish
        </Button>
      </div>
    </div>
  );
}
