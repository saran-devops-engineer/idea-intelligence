import { NextResponse } from "next/server";
import { createServerRegistry } from "@/infrastructure/ai/registry";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("audio");
    const providerId = String(form.get("provider") ?? "openai-whisper");

    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
    }

    const registry = createServerRegistry();
    const speech = registry.getSpeech(providerId);
    const text = await speech.transcribe(file);

    return NextResponse.json({ text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Transcription failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
