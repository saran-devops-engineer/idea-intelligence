import type { SpeechProvider } from "@/domain/providers/ai";

export class OpenAiWhisperProvider implements SpeechProvider {
  readonly id = "openai-whisper";

  constructor(
    private readonly apiKey: string,
    private readonly model = process.env.OPENAI_TRANSCRIBE_MODEL ?? "whisper-1",
  ) {}

  async transcribe(audio: Blob, options?: { language?: string }): Promise<string> {
    const form = new FormData();
    form.append("file", audio, "recording.webm");
    form.append("model", this.model);
    if (options?.language) {
      form.append("language", options.language);
    }

    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: form,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Whisper transcription failed: ${response.status} ${err}`);
    }

    const data = (await response.json()) as { text?: string };
    return data.text?.trim() ?? "";
  }
}
