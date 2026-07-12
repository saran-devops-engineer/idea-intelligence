import type { IdeaDocument, InterviewMessage } from "@/domain/entities/idea";
import type { ChatMessage, InterviewTurnResult, LlmProvider, SpeechProvider } from "@/domain/providers/ai";
import { average, clamp } from "@/lib/utils";

const QUESTION_BANK = [
  "What problem does this solve, in one sentence?",
  "Who experiences this problem most often?",
  "When does this problem usually show up?",
  "How do people solve this today?",
  "Why would your approach be better than existing options?",
  "What would a minimal MVP look like in the first week?",
  "What assumptions are you making that could be wrong?",
  "What's the single next action that would move this forward?",
];

function hashText(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) {
    h = (h << 5) - h + text.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export class MockLlmProvider implements LlmProvider {
  readonly id = "mock";

  async chat(messages: ChatMessage[], options?: { json?: boolean }): Promise<string> {
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    const transcriptMatch = lastUser.match(/Transcript:\n([\s\S]*?)(?:\n\n|$)/);
    const transcript = transcriptMatch?.[1]?.trim() ?? lastUser.slice(0, 200);

    if (options?.json && lastUser.includes("interview")) {
      const answered = (lastUser.match(/User:/g) ?? []).length;
      const done = answered >= 5;
      const result: InterviewTurnResult = done
        ? { done: true, progress: 100, rationale: "Enough context collected." }
        : {
            done: false,
            question: QUESTION_BANK[Math.min(answered, QUESTION_BANK.length - 1)],
            progress: Math.round(((answered + 1) / 6) * 100),
            rationale: "Gathering missing product context.",
          };
      return JSON.stringify(result);
    }

    if (options?.json) {
      const title =
        transcript.split(/[.!?]/)[0]?.trim().slice(0, 60) || "Captured Idea";
      const doc = buildMockDocument(title, transcript, messages);
      return JSON.stringify(doc);
    }

    return "Tell me more about the core problem this idea solves.";
  }

  async embed(texts: string[]): Promise<number[][]> {
    return texts.map((text) => {
      const dims = 64;
      const vec = new Array<number>(dims).fill(0);
      const tokens = text.toLowerCase().split(/\W+/).filter(Boolean);
      for (const token of tokens) {
        const i = hashText(token) % dims;
        vec[i] = (vec[i] ?? 0) + 1;
      }
      const mag = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
      return vec.map((v) => v / mag);
    });
  }
}

export class MockSpeechProvider implements SpeechProvider {
  readonly id = "mock";

  async transcribe(): Promise<string> {
    return "I had an idea for an app that turns quick voice notes into structured product ideas with an AI interview so my future self actually understands why the idea mattered.";
  }
}

export class BrowserSpeechProvider implements SpeechProvider {
  readonly id = "browser";

  async transcribe(): Promise<string> {
    throw new Error(
      "Browser speech provider is used during live dictation only. Upload transcription should use Whisper or mock.",
    );
  }
}

function buildMockDocument(title: string, transcript: string, messages: ChatMessage[]): IdeaDocument {
  const interviewBits = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => m.content)
    .join(" ");

  const novelty = clamp(6 + (hashText(title) % 3), 1, 10);
  const difficulty = clamp(5 + (hashText(transcript) % 4), 1, 10);
  const impact = clamp(6 + (hashText(interviewBits) % 3), 1, 10);
  const revenuePotential = clamp(4 + (hashText(title + "r") % 4), 1, 10);
  const personalValue = clamp(7 + (hashText(title + "p") % 3), 1, 10);
  const marketSize = clamp(5 + (hashText(title + "m") % 4), 1, 10);
  const timeRequired = clamp(5 + (hashText(title + "t") % 4), 1, 10);
  const overall = Number(
    average([novelty, 11 - difficulty, impact, revenuePotential, personalValue, marketSize, 11 - timeRequired]).toFixed(
      1,
    ),
  );

  return {
    title,
    oneLineSummary: `A focused product concept derived from: ${title}`,
    problemStatement:
      "Spontaneous ideas fade quickly. Voice notes preserve audio, but not the reasoning, assumptions, or next steps needed later.",
    currentSolutions: "Voice memos, notes apps, and generic AI chat transcripts.",
    whyCurrentSolutionsFail:
      "They store raw content without structured understanding, scoring, or follow-up interview context.",
    targetUsers: "Builders, founders, and independent creators who capture ideas on the go.",
    useCases: [
      "Capture an idea while walking or driving",
      "Clarify the idea through a short AI interview",
      "Retrieve related past ideas months later",
    ],
    proposedSolution:
      transcript ||
      "A mobile-first PWA that records voice, interviews for missing context, and saves a structured searchable idea document offline.",
    uniqueValue: "Preserves understanding, not just audio — with scoring, related ideas, and offline-first storage.",
    mvp: "Record → transcribe → interview → generate structured idea → local search.",
    architecture:
      "Next.js PWA, IndexedDB via Dexie, provider-abstracted LLM/STT, semantic + keyword search.",
    technicalChallenges: [
      "Reliable mobile audio capture",
      "Interview stopping criteria",
      "Meaningful semantic relatedness offline",
    ],
    risks: ["Transcription quality variance", "Over-interview fatigue", "API cost/latency"],
    competitors: ["Voice Memos", "Notion AI", "Otter", "Reflect"],
    estimatedBuildTime: "2–4 weeks for a polished personal MVP",
    estimatedDifficulty: "Medium",
    futureRoadmap: ["Multi-provider routing", "Local embeddings", "Weekly idea review"],
    businessPotential: "Strong as a personal productivity wedge; optional premium sync later.",
    keywords: ["voice", "ideas", "pwa", "interview", "knowledge"],
    tags: ["product", "ai", "personal-knowledge"],
    actionItems: ["Ship recording flow", "Tune interview prompts", "Validate search quality"],
    nextStep: "Record one real idea and refine the interview depth.",
    openQuestions: ["Should sync ever be added?", "Ideal interview length?"],
    confidenceScore: 72,
    scores: {
      novelty,
      difficulty,
      impact,
      revenuePotential,
      personalValue,
      marketSize,
      timeRequired,
      overall,
      explanations: {
        novelty: "Combines capture, interview, and structured knowledge in one loop.",
        difficulty: "Mobile audio + AI orchestration + offline storage add complexity.",
        impact: "High personal leverage for idea retention and follow-through.",
        revenuePotential: "Niche but sticky personal tool; monetization secondary.",
        personalValue: "Directly addresses the user's stated pain.",
        marketSize: "Meaningful among indie builders; not mass-consumer by default.",
        timeRequired: "MVP is achievable quickly with a focused scope.",
        overall: "Strong personal-value idea with clear MVP path.",
      },
    },
  };
}

export function interviewMessagesToChat(messages: InterviewMessage[]): ChatMessage[] {
  return messages.map((m) => ({
    role: m.role === "system" ? "system" : m.role,
    content: m.content,
  }));
}
