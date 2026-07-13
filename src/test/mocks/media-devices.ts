/**
 * Test doubles for MediaRecorder / getUserMedia.
 * Used by recording engine tests in CI without hardware.
 */

export class MockMediaRecorder {
  static isTypeSupported = () => true;
  state: RecordingState = "inactive";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(
    readonly stream: MediaStream,
    readonly options?: MediaRecorderOptions,
  ) {}

  start(): void {
    this.state = "recording";
    this.ondataavailable?.({ data: new Blob(["mock-audio"], { type: "audio/webm" }) });
  }

  pause(): void {
    this.state = "paused";
  }

  resume(): void {
    this.state = "recording";
  }

  stop(): void {
    this.state = "inactive";
    this.onstop?.();
  }
}

export function installMockMediaDevices(): () => void {
  const originalRecorder = globalThis.MediaRecorder;
  const originalGetUserMedia = navigator.mediaDevices?.getUserMedia?.bind(navigator.mediaDevices);

  Object.defineProperty(globalThis, "MediaRecorder", {
    writable: true,
    value: MockMediaRecorder,
  });

  Object.defineProperty(navigator, "mediaDevices", {
    writable: true,
    value: {
      getUserMedia: async () =>
        ({
          getTracks: () => [{ stop: () => undefined }],
          active: true,
        }) as unknown as MediaStream,
    },
  });

  return () => {
    if (originalRecorder) {
      Object.defineProperty(globalThis, "MediaRecorder", {
        writable: true,
        value: originalRecorder,
      });
    }
    if (originalGetUserMedia) {
      Object.defineProperty(navigator, "mediaDevices", {
        writable: true,
        value: { getUserMedia: originalGetUserMedia },
      });
    }
  };
}
