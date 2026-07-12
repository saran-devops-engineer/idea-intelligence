import { NextResponse } from "next/server";
import { z } from "zod";
import { generateIdeaDocument, embedIdea } from "@/application/services/idea-ai-service";
import { createIdea } from "@/application/services/idea-factory";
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
  provider: z.string().optional(),
  includeEmbedding: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const registry = createServerRegistry();
    const llm = registry.getLlm(body.provider ?? "openai");
    const document = await generateIdeaDocument({
      llm,
      transcript: body.transcript,
      interview: body.interview,
    });

    let embedding: number[] | undefined;
    if (body.includeEmbedding !== false) {
      const temp = createIdea({ transcript: body.transcript, interview: body.interview, document });
      embedding = await embedIdea(llm, temp);
    }

    return NextResponse.json({ document, embedding });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
