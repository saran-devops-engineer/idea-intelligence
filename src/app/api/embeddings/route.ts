import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerRegistry } from "@/infrastructure/ai/registry";

export const runtime = "nodejs";

const bodySchema = z.object({
  texts: z.array(z.string()).min(1),
  provider: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const registry = createServerRegistry();
    const llm = registry.getLlm(body.provider ?? "openai");
    if (!llm.embed) {
      return NextResponse.json({ error: "Provider does not support embeddings" }, { status: 400 });
    }
    const embeddings = await llm.embed(body.texts);
    return NextResponse.json({ embeddings });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Embedding failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
