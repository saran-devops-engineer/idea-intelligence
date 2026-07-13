import type { ZodSchema } from "zod";
import { validationErrorFromZod } from "@/domain/errors/storage-error";

export function parseEntity<T>(schema: ZodSchema<T>, value: unknown, entity: string): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw validationErrorFromZod(result.error, entity);
  }
  return result.data;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function startOfTodayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(iso).toLocaleDateString();
}

export function averageScore(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function compositeAnalysisScore(scores: {
  novelty: number;
  technicalComplexity: number;
  personalValue: number;
  businessPotential: number;
  impact: number;
  timeRequired: number;
  marketPotential: number;
  feasibility: number;
}): number {
  return averageScore([
    scores.novelty,
    scores.technicalComplexity,
    scores.personalValue,
    scores.businessPotential,
    scores.impact,
    scores.timeRequired,
    scores.marketPotential,
    scores.feasibility,
  ]);
}
