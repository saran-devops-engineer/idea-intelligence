"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatDuration } from "@/lib/utils";

export type RecorderState = "idle" | "recording" | "paused";

export interface UseAudioRecorderResult {
  state: RecorderState;
  duration: number;
  levels: number[];
  error: string | null;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => Promise<Blob | null>;
  cancel: () => void;
}

export function useAudioRecorder(): UseAudioRecorderResult {
  const [state, setState] = useState<RecorderState>("idle");
  const [duration, setDuration] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array.from({ length: 24 }, () => 0.08));
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const cleanupMeter = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    analyserRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
  }, []);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startMeter = useCallback((stream: MediaStream) => {
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteFrequencyData(data);
      const next = Array.from({ length: 24 }, (_, i) => {
        const v = data[i % data.length] ?? 0;
        return Math.max(0.08, v / 255);
      });
      setLevels(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  }, []);

  const start = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(100);
      setState("recording");
      setDuration(0);
      startMeter(stream);
      clearTimer();
      timerRef.current = window.setInterval(() => setDuration((d) => d + 1), 1000);
    } catch {
      setError("Microphone permission is required to record.");
      setState("idle");
    }
  }, [clearTimer, startMeter]);

  const pause = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.pause();
      setState("paused");
      clearTimer();
    }
  }, [clearTimer]);

  const resume = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "paused") {
      recorder.resume();
      setState("recording");
      clearTimer();
      timerRef.current = window.setInterval(() => setDuration((d) => d + 1), 1000);
    }
  }, [clearTimer]);

  const stop = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return null;

    const blob = await new Promise<Blob | null>((resolve) => {
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        resolve(new Blob(chunksRef.current, { type }));
      };
      recorder.stop();
    });

    clearTimer();
    cleanupMeter();
    stopTracks();
    mediaRecorderRef.current = null;
    setState("idle");
    setLevels(Array.from({ length: 24 }, () => 0.08));
    return blob;
  }, [clearTimer, cleanupMeter, stopTracks]);

  const cancel = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    clearTimer();
    cleanupMeter();
    stopTracks();
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    setDuration(0);
    setState("idle");
    setLevels(Array.from({ length: 24 }, () => 0.08));
  }, [clearTimer, cleanupMeter, stopTracks]);

  useEffect(() => () => {
    clearTimer();
    cleanupMeter();
    stopTracks();
  }, [clearTimer, cleanupMeter, stopTracks]);

  return { state, duration, levels, error, start, pause, resume, stop, cancel };
}

export { formatDuration };
