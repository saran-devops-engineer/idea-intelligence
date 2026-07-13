import type { WaveformGenerator } from "@/domain/ports/recording";

export class AnalyserWaveformGenerator implements WaveformGenerator {
  private context: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private rafId: number | null = null;
  private listeners = new Set<(level: number) => void>();

  start(stream: MediaStream): void {
    this.stop();
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.context = new AudioCtx();
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 256;
    this.source = this.context.createMediaStreamSource(stream);
    this.source.connect(this.analyser);

    const data = new Uint8Array(this.analyser.frequencyBinCount);
    const tick = () => {
      if (!this.analyser) return;
      this.analyser.getByteFrequencyData(data);
      const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
      const level = Math.min(1, avg / 128);
      this.listeners.forEach((cb) => cb(level));
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.source?.disconnect();
    this.source = null;
    this.analyser = null;
    void this.context?.close();
    this.context = null;
  }

  onLevel(callback: (level: number) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

/** Static placeholder levels when Web Audio is unavailable. */
export class PlaceholderWaveformGenerator implements WaveformGenerator {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(level: number) => void>();

  start(): void {
    this.stop();
    this.intervalId = setInterval(() => {
      const level = 0.15 + Math.random() * 0.35;
      this.listeners.forEach((cb) => cb(level));
    }, 120);
  }

  stop(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
  }

  onLevel(callback: (level: number) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}
