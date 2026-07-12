import type { Idea } from "@/domain/entities/idea";
import { SAMPLE_IDEAS } from "@/data/sample-ideas";
import { ideaRepository } from "@/infrastructure/repositories/idea-repository";

const SEED_FLAG = "idea-intelligence-seeded-v1";

export async function seedSampleIdeasIfEmpty(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(SEED_FLAG)) return;

  const count = await ideaRepository.count();
  if (count === 0) {
    for (const idea of SAMPLE_IDEAS) {
      await ideaRepository.create(idea as Idea);
    }
  }
  window.localStorage.setItem(SEED_FLAG, "1");
}
