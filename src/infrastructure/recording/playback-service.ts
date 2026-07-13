import type { PlaybackEngine } from "@/domain/ports/recording";

export class HtmlAudioPlaybackEngine implements PlaybackEngine {
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private endedListeners = new Set<() => void>();
  private timeListeners = new Set<(ms: number) => void>();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  load(blob: Blob): void {
    this.dispose();
    this.objectUrl = URL.createObjectURL(blob);
    this.audio = new Audio(this.objectUrl);
    this.audio.addEventListener("ended", () => this.endedListeners.forEach((cb) => cb()));
    this.startTimePolling();
  }

  async play(): Promise<void> {
    if (!this.audio) throw new Error("No audio loaded");
    await this.audio.play();
  }

  pause(): void {
    this.audio?.pause();
  }

  stop(): void {
    if (!this.audio) return;
    this.audio.pause();
    this.audio.currentTime = 0;
  }

  getCurrentTimeMs(): number {
    return Math.round((this.audio?.currentTime ?? 0) * 1000);
  }

  getDurationMs(): number {
    const d = this.audio?.duration;
    if (!d || Number.isNaN(d)) return 0;
    return Math.round(d * 1000);
  }

  onEnded(callback: () => void): () => void {
    this.endedListeners.add(callback);
    return () => this.endedListeners.delete(callback);
  }

  onTimeUpdate(callback: (ms: number) => void): () => void {
    this.timeListeners.add(callback);
    return () => this.timeListeners.delete(callback);
  }

  dispose(): void {
    this.stopTimePolling();
    this.audio = null;
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
    this.endedListeners.clear();
    this.timeListeners.clear();
  }

  private startTimePolling(): void {
    this.stopTimePolling();
    this.intervalId = setInterval(() => {
      this.timeListeners.forEach((cb) => cb(this.getCurrentTimeMs()));
    }, 200);
  }

  private stopTimePolling(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
  }
}
