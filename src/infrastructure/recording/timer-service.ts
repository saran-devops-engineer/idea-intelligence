import type { TimerService } from "@/domain/ports/recording";

export class IntervalTimerService implements TimerService {
  private elapsedMs = 0;
  private running = false;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private lastTickAt = 0;
  private listeners = new Set<(ms: number) => void>();

  start(): void {
    this.elapsedMs = 0;
    this.running = true;
    this.lastTickAt = Date.now();
    this.startInterval();
  }

  pause(): void {
    if (!this.running) return;
    this.elapsedMs += Date.now() - this.lastTickAt;
    this.running = false;
    this.stopInterval();
    this.emit();
  }

  resume(): void {
    if (this.running) return;
    this.running = true;
    this.lastTickAt = Date.now();
    this.startInterval();
  }

  stop(): number {
    if (this.running) {
      this.elapsedMs += Date.now() - this.lastTickAt;
      this.running = false;
    }
    this.stopInterval();
    this.emit();
    return this.elapsedMs;
  }

  reset(): void {
    this.stopInterval();
    this.elapsedMs = 0;
    this.running = false;
    this.emit();
  }

  getElapsedMs(): number {
    if (!this.running) return this.elapsedMs;
    return this.elapsedMs + (Date.now() - this.lastTickAt);
  }

  onTick(callback: (ms: number) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private startInterval(): void {
    this.stopInterval();
    this.intervalId = setInterval(() => this.emit(), 250);
  }

  private stopInterval(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
  }

  private emit(): void {
    const ms = this.getElapsedMs();
    this.listeners.forEach((cb) => cb(ms));
  }
}
