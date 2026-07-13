export class AudioManager {
  private stream: MediaStream | null = null;

  async acquire(): Promise<MediaStream> {
    await this.release();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    return this.stream;
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  async release(): Promise<void> {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }

  isActive(): boolean {
    return Boolean(this.stream?.active);
  }
}
