"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Trash2, Pencil, Check } from "lucide-react";
import type { Idea, IdeaDocument } from "@/domain/entities/idea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import { deleteIdea, toggleFavorite, updateIdeaDocument } from "@/hooks/use-ideas";

const SECTIONS: Array<{ key: keyof IdeaDocument; label: string; list?: boolean }> = [
  { key: "oneLineSummary", label: "Summary" },
  { key: "problemStatement", label: "Problem" },
  { key: "currentSolutions", label: "Current Solutions" },
  { key: "whyCurrentSolutionsFail", label: "Why They Fail" },
  { key: "targetUsers", label: "Target Users" },
  { key: "useCases", label: "Use Cases", list: true },
  { key: "proposedSolution", label: "Solution" },
  { key: "uniqueValue", label: "Unique Value" },
  { key: "mvp", label: "MVP" },
  { key: "architecture", label: "Technical Approach" },
  { key: "technicalChallenges", label: "Technical Challenges", list: true },
  { key: "risks", label: "Risks", list: true },
  { key: "competitors", label: "Competitors", list: true },
  { key: "estimatedBuildTime", label: "Estimated Build Time" },
  { key: "estimatedDifficulty", label: "Estimated Difficulty" },
  { key: "futureRoadmap", label: "Future Features", list: true },
  { key: "businessPotential", label: "Business Potential" },
  { key: "actionItems", label: "Action Items", list: true },
  { key: "nextStep", label: "Next Step" },
  { key: "openQuestions", label: "Open Questions", list: true },
];

export function IdeaDetail({ idea }: { idea: Idea }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<IdeaDocument>>(idea.document);

  const scores = idea.document.scores;

  const scoreEntries = useMemo(() => {
    if (!scores) return [];
    return (
      [
        ["Novelty", scores.novelty, scores.explanations.novelty],
        ["Difficulty", scores.difficulty, scores.explanations.difficulty],
        ["Impact", scores.impact, scores.explanations.impact],
        ["Revenue", scores.revenuePotential, scores.explanations.revenuePotential],
        ["Personal", scores.personalValue, scores.explanations.personalValue],
        ["Market", scores.marketSize, scores.explanations.marketSize],
        ["Time", scores.timeRequired, scores.explanations.timeRequired],
      ] as const
    );
  }, [scores]);

  async function save() {
    await updateIdeaDocument(idea.id, draft);
    setEditing(false);
  }

  async function onDelete() {
    if (!confirm("Delete this idea permanently?")) return;
    await deleteIdea(idea.id);
    router.replace("/");
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-28">
      <div className="flex items-start justify-between gap-3">
        <div>
          {editing ? (
            <Input
              value={draft.title ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              className="mb-2 text-xl font-semibold"
            />
          ) : (
            <h1 className="text-2xl font-semibold tracking-tight">{idea.document.title || "Untitled"}</h1>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {(idea.document.tags ?? []).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
            <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Confidence {idea.document.confidenceScore ?? 0}%
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => void toggleFavorite(idea.id)} aria-label="Favorite">
            <Star className={`h-5 w-5 ${idea.isFavorite ? "fill-blue-500 text-blue-500" : ""}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => (editing ? void save() : setEditing(true))}
            aria-label={editing ? "Save" : "Edit"}
          >
            {editing ? <Check className="h-5 w-5" /> : <Pencil className="h-5 w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => void onDelete()} aria-label="Delete">
            <Trash2 className="h-5 w-5 text-red-500" />
          </Button>
        </div>
      </div>

      {scores ? (
        <Card>
          <CardHeader>
            <CardTitle>Idea Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-semibold text-blue-600">{scores.overall.toFixed(1)}</span>
              <span className="pb-1 text-sm text-zinc-400">/ 10 overall</span>
            </div>
            <p className="text-sm text-zinc-500">{scores.explanations.overall}</p>
            <div className="grid grid-cols-2 gap-2">
              {scoreEntries.map(([label, value, explanation]) => (
                <div key={label} className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-800/60">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>{label}</span>
                    <span className="text-blue-600">{value}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{explanation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {SECTIONS.map(({ key, label, list }) => {
        const value = draft[key];
        if (!editing && (value == null || value === "" || (Array.isArray(value) && value.length === 0))) {
          return null;
        }
        return (
          <Card key={key}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent>
              {editing ? (
                list ? (
                  <Textarea
                    value={Array.isArray(value) ? value.join("\n") : ""}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        [key]: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                  />
                ) : (
                  <Textarea
                    value={typeof value === "string" ? value : ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                  />
                )
              ) : list && Array.isArray(value) ? (
                <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {value.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{String(value)}</p>
              )}
            </CardContent>
          </Card>
        );
      })}

      {idea.relatedIdeas.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Related Ideas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {idea.relatedIdeas.map((rel) => (
              <Link
                key={rel.ideaId}
                href={`/ideas/${rel.ideaId}`}
                className="block rounded-2xl bg-zinc-50 px-4 py-3 transition hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">This idea relates to… {rel.title}</span>
                  <span className="text-xs text-blue-600">{Math.round(rel.similarity * 100)}%</span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{rel.reason}</p>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
