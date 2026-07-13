const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/ogg",
] as const;

export interface AudioFormatSelection {
  mimeType: string;
  extension: string;
}

export function selectAudioMimeType(
  isTypeSupported: (mime: string) => boolean = defaultIsTypeSupported,
): AudioFormatSelection {
  for (const mime of MIME_CANDIDATES) {
    if (isTypeSupported(mime)) {
      return { mimeType: mime, extension: extensionForMime(mime) };
    }
  }
  return { mimeType: "audio/webm", extension: "webm" };
}

function defaultIsTypeSupported(mime: string): boolean {
  if (typeof MediaRecorder === "undefined") return false;
  return MediaRecorder.isTypeSupported(mime);
}

function extensionForMime(mime: string): string {
  if (mime.includes("mp4")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

export function isRecordingSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined"
  );
}

export function buildRecordingFileName(extension: string, date = new Date()): string {
  const stamp = date.toISOString().replace(/[:.]/g, "-");
  return `recording-${stamp}.${extension}`;
}
