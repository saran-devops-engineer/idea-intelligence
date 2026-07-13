export interface NormalizeOptions {
  fillerWords?: string[];
  preservePunctuation?: boolean;
}

const DEFAULT_FILLERS = [
  "um",
  "uh",
  "like",
  "you know",
  "sort of",
  "kind of",
  "i mean",
  "basically",
  "actually",
];

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function normalizeTranscript(rawText: string, options?: NormalizeOptions): string {
  const fillers = (options?.fillerWords ?? DEFAULT_FILLERS).map(escapeRegex);
  let text = rawText.replace(/\s+/g, " ").trim();
  if (!text) return "";

  if (fillers.length > 0) {
    const fillerPattern = new RegExp(`\\b(?:${fillers.join("|")})\\b[,\\s]*`, "gi");
    text = text.replace(fillerPattern, " ");
    text = text.replace(/\s{2,}/g, " ").trim();
  }

  text = text.replace(/\s+([,.!?;:])/g, "$1");
  text = text.replace(/([.!?])\s*([a-z])/g, (_match, punct, letter) => `${punct} ${letter}`);

  if (options?.preservePunctuation !== false) {
    const first = text.charAt(0);
    if (first && first === first.toLowerCase()) {
      text = first.toUpperCase() + text.slice(1);
    }
    if (text && !/[.!?]$/.test(text)) {
      text = `${text}.`;
    }
  }

  return text.trim();
}

function escapeRegex(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
