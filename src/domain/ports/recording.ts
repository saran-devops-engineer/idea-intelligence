import type { RecordingLevelSample, RecordingSession } from "@/domain/entities/recording";

export type PermissionState =
  "unknown" | "granted" | "denied" | "blocked" | "unsupported" | "unavailable";

export interface RecordingEngineCallbacks {
  onStateChange?: (session: RecordingSession) => void;
  onLevel?: (sample: RecordingLevelSample) => void;
  onError?: (message: string) => void;
}

export interface RecordingEngine {
  getSession(): RecordingSession;
  requestPermission(): Promise<PermissionState>;
  start(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  stop(): Promise<Blob>;
  cancel(): Promise<void>;
  reset(): Promise<void>;
  dispose(): void;
}

export interface PermissionManager {
  getState(): PermissionState;
  request(): Promise<PermissionState>;
  isSupported(): boolean;
}

export interface WaveformGenerator {
  start(stream: MediaStream): void;
  stop(): void;
  onLevel(callback: (level: number) => void): () => void;
}

export interface PlaybackEngine {
  load(blob: Blob): void;
  play(): Promise<void>;
  pause(): void;
  stop(): void;
  getCurrentTimeMs(): number;
  getDurationMs(): number;
  onEnded(callback: () => void): () => void;
  onTimeUpdate(callback: (ms: number) => void): () => void;
  dispose(): void;
}

export interface TimerService {
  start(): void;
  pause(): void;
  resume(): void;
  stop(): number;
  reset(): void;
  getElapsedMs(): number;
  onTick(callback: (ms: number) => void): () => void;
}

export interface RecordingRepository {
  getActiveSession(): RecordingSession | null;
  saveActiveSession(session: RecordingSession): Promise<void>;
  clearActiveSession(): Promise<void>;
  listAbandonedSessions(): Promise<RecordingSession[]>;
  cleanupAbandoned(maxAgeMs: number): Promise<number>;
}
