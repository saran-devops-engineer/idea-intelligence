import type { PermissionManager, PermissionState } from "@/domain/ports/recording";
import { isRecordingSupported } from "@/infrastructure/recording/mime-support";

export class BrowserPermissionManager implements PermissionManager {
  getState(): PermissionState {
    if (!isRecordingSupported()) return "unsupported";
    return "unknown";
  }

  async request(): Promise<PermissionState> {
    if (!isRecordingSupported()) return "unsupported";

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      return "granted";
    } catch (error) {
      return mapPermissionError(error);
    }
  }

  isSupported(): boolean {
    return isRecordingSupported();
  }
}

export async function queryMicrophonePermission(): Promise<PermissionState> {
  if (!isRecordingSupported()) return "unsupported";

  try {
    if (navigator.permissions?.query) {
      const result = await navigator.permissions.query({
        name: "microphone" as PermissionName,
      });
      if (result.state === "granted") return "granted";
      if (result.state === "denied") return "blocked";
      return "denied";
    }
  } catch {
    // Safari may not support permissions.query for microphone
  }
  return "unknown";
}

export function mapPermissionError(error: unknown): PermissionState {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "blocked";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "unavailable";
    }
  }
  return "denied";
}
