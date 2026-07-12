import { NextResponse } from "next/server";
import { z } from "zod";
import { runInterviewTurn } from "@/application/services/idea-ai-service";
import { createServerRegistry } from "@/infrastructure/ai/registry";

export const runtime = "nodejs";

const bodySchema = z.object({
  transcript: z.string().min(1),
  interview: z.array(
    z.object({
      id: z.string(),
      role: z.enum(["assistant", "user", "system"]),
      content: z.string(),
      createdAt: z.string(),
    }),
  ),
  depth: z.enum(["light", "standard", "deep"]).optional(),
  provider: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const registry = createServerRegistry();
    const llm = registry.getLlm(body.provider ?? "openai");
    const result = await runInterviewTurn({
      llm,
      transcript: body.transcript,
      interview: body.interview,
      depth: body.depth,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Interview failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
