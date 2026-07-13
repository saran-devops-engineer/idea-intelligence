import { nanoid } from "nanoid";
import type {
  RecordingEngine,
  RecordingEngineCallbacks,
  RecordingRepository,
  TimerService,
  WaveformGenerator,
} from "@/domain/ports/recording";
import {
  MIN_RECORDING_MS,
  type RecordingSession,
  type RecordingSessionStatus,
} from "@/domain/entities/recording";
import { AppError } from "@/domain/errors/app-error";
import { nowIso } from "@/application/services/storage-utils";
import { AudioManager } from "@/infrastructure/recording/audio-manager";
import { BrowserPermissionManager } from "@/infrastructure/recording/browser-permission-manager";
import {
  buildRecordingFileName,
  selectAudioMimeType,
} from "@/infrastructure/recording/mime-support";
import { transition } from "@/infrastructure/recording/recording-state-machine";
import { IntervalTimerService } from "@/infrastructure/recording/timer-service";
import {
  AnalyserWaveformGenerator,
  PlaceholderWaveformGenerator,
} from "@/infrastructure/recording/waveform-analyzer";

function createInitialSession(): RecordingSession {
  const now = nowIso();
  return {
    id: nanoid(),
    ideaId: null,
    attachmentId: null,
    status: "idle",
    mimeType: null,
    durationMs: 0,
    fileName: null,
    sampleRate: null,
    blob: null,
    errorMessage: null,
    createdAt: now,
    updatedAt: now,
  };
}

export class MediaRecorderEngine implements RecordingEngine {
  private session: RecordingSession = createInitialSession();
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private readonly audioManager = new AudioManager();
  private readonly permissionManager = new BrowserPermissionManager();
  private readonly timer: TimerService;
  private readonly waveform: WaveformGenerator;
  private readonly callbacks: RecordingEngineCallbacks;
  private readonly repository: RecordingRepository | null;
  private visibilityHandler: (() => void) | null = null;

  constructor(
    callbacks: RecordingEngineCallbacks = {},
    deps?: {
      timer?: TimerService;
      waveform?: WaveformGenerator;
      repository?: RecordingRepository;
    },
  ) {
    this.callbacks = callbacks;
    this.timer = deps?.timer ?? new IntervalTimerService();
    this.waveform =
      deps?.waveform ??
      (typeof window !== "undefined" && "AudioContext" in window
        ? new AnalyserWaveformGenerator()
        : new PlaceholderWaveformGenerator());
    this.repository = deps?.repository ?? null;

    this.timer.onTick((ms) => {
      this.patchSession({ durationMs: ms });
    });

    if (typeof document !== "undefined") {
      this.visibilityHandler = () => {
        if (document.hidden && this.session.status === "recording") {
          void this.pause();
        }
      };
      document.addEventListener("visibilitychange", this.visibilityHandler);
    }
  }

  getSession(): RecordingSession {
    return this.session;
  }

  async requestPermission(): Promise<import("@/domain/ports/recording").PermissionState> {
    this.patchSession({ status: "requesting_permission" });
    const state = await this.permissionManager.request();
    if (state === "granted") {
      this.patchSession({ status: "ready" });
    } else {
      this.fail(this.permissionMessage(state));
    }
    return state;
  }

  async start(): Promise<void> {
    if (this.session.status !== "ready" && this.session.status !== "stopped") {
      throw new AppError("recording", "Cannot start from current state.");
    }

    if (this.session.status === "stopped") {
      this.chunks = [];
      this.session.blob = null;
    }

    try {
      const stream = await this.audioManager.acquire();
      const { mimeType, extension } = selectAudioMimeType();
      this.recorder = new MediaRecorder(stream, { mimeType });
      this.chunks = [];

      this.recorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data);
      };

      this.recorder.onerror = () => this.fail("Recording was interrupted.");

      this.recorder.start(250);
      this.timer.start();
      const streamForWaveform = this.audioManager.getStream();
      if (streamForWaveform) this.waveform.start(streamForWaveform);

      this.waveform.onLevel((level) => {
        this.callbacks.onLevel?.({ timestamp: Date.now(), level });
      });

      this.patchSession({
        mimeType,
        fileName: buildRecordingFileName(extension),
        sampleRate: null,
      });
      this.setStatus("recording");
      await this.persistSession();
    } catch (error) {
      this.fail(mapRecordingError(error));
      throw toAppRecordingError(error);
    }
  }

  async pause(): Promise<void> {
    if (this.session.status !== "recording") return;
    this.recorder?.pause();
    this.timer.pause();
    this.waveform.stop();
    this.setStatus("paused");
    await this.persistSession();
  }

  async resume(): Promise<void> {
    if (this.session.status !== "paused") return;
    this.recorder?.resume();
    this.timer.resume();
    const stream = this.audioManager.getStream();
    if (stream) this.waveform.start(stream);
    this.setStatus("recording");
    await this.persistSession();
  }

  async stop(): Promise<Blob> {
    if (this.session.status !== "recording" && this.session.status !== "paused") {
      throw new AppError("recording", "Nothing to stop.");
    }

    const durationMs = this.timer.stop();
    this.waveform.stop();

    const blob = await this.finalizeRecorder();
    await this.audioManager.release();

    if (durationMs < MIN_RECORDING_MS) {
      this.patchSession({ blob, durationMs });
      this.fail("Recording is too short. Try at least one second.");
      throw new AppError("recording", "Recording is too short.");
    }

    this.patchSession({ blob, durationMs });
    this.setStatus("stopped");
    await this.persistSession();
    return blob;
  }

  async cancel(): Promise<void> {
    try {
      this.recorder?.stop();
    } catch {
      // ignore
    }
    this.timer.reset();
    this.waveform.stop();
    await this.audioManager.release();
    this.chunks = [];
    this.patchSession({ blob: null, durationMs: 0 });
    this.setStatus("cancelled");
    await this.repository?.clearActiveSession();
    this.resetToReady();
  }

  async reset(): Promise<void> {
    await this.cancel();
  }

  dispose(): void {
    this.waveform.stop();
    void this.audioManager.release();
    this.recorder = null;
    if (this.visibilityHandler) {
      document.removeEventListener("visibilitychange", this.visibilityHandler);
    }
  }

  private async finalizeRecorder(): Promise<Blob> {
    const recorder = this.recorder;
    if (!recorder) throw new AppError("recording", "Recorder not initialized.");

    return new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        const mime = this.session.mimeType ?? "audio/webm";
        const blob = new Blob(this.chunks, { type: mime });
        if (blob.size === 0) {
          reject(new AppError("recording", "Recording was empty."));
          return;
        }
        resolve(blob);
      };
      try {
        recorder.stop();
      } catch (error) {
        reject(error);
      }
    });
  }

  private setStatus(status: RecordingSessionStatus): void {
    this.session = {
      ...this.session,
      status: transition(this.session.status, status),
      updatedAt: nowIso(),
    };
    this.callbacks.onStateChange?.(this.session);
  }

  private patchSession(
    patch: Partial<RecordingSession> & { status?: RecordingSessionStatus },
  ): void {
    const nextStatus = patch.status;
    if (nextStatus && nextStatus !== this.session.status) {
      this.session = {
        ...this.session,
        ...patch,
        status: transition(this.session.status, nextStatus),
        updatedAt: nowIso(),
      };
    } else {
      this.session = { ...this.session, ...patch, updatedAt: nowIso() };
    }
    this.callbacks.onStateChange?.(this.session);
  }

  private fail(message: string): void {
    this.session = {
      ...this.session,
      status: "error",
      errorMessage: message,
      updatedAt: nowIso(),
    };
    this.callbacks.onError?.(message);
    this.callbacks.onStateChange?.(this.session);
  }

  private resetToReady(): void {
    this.session = { ...createInitialSession(), status: "ready" };
    this.callbacks.onStateChange?.(this.session);
  }

  private async persistSession(): Promise<void> {
    await this.repository?.saveActiveSession(this.session);
  }

  private permissionMessage(state: import("@/domain/ports/recording").PermissionState): string {
    switch (state) {
      case "blocked":
        return "Microphone blocked. Enable access in browser settings, then retry.";
      case "unavailable":
        return "No microphone found. Connect a mic and retry.";
      case "unsupported":
        return "Recording is not supported in this browser.";
      default:
        return "Microphone permission denied.";
    }
  }
}

export function mapRecordingError(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof DOMException) {
    if (error.name === "QuotaExceededError") return "Storage is full. Free space and retry.";
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Recording failed.";
}

function toAppRecordingError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  return new AppError("recording", mapRecordingError(error), error);
}
