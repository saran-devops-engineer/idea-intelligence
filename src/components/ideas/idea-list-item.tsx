"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Star } from "lucide-react";
import type { Idea } from "@/domain/entities/idea";
import { getIdeaDisplayTitle } from "@/domain/entities/idea";
import { Badge } from "@/components/ui/feedback";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function IdeaListItem({ idea }: { idea: Idea }) {
  const href =
    idea.status === "complete"
      ? `/ideas/${idea.id}`
      : idea.status === "interviewing" || idea.status === "generating"
        ? `/interview/${idea.id}`
        : `/ideas/${idea.id}`;

  return (
    <Link href={href} className="block">
      <Card className="transition-transform active:scale-[0.99]">
        <CardContent className="flex items-start justify-between gap-3 py-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="truncate text-[15px] font-semibold tracking-tight">
                {getIdeaDisplayTitle(idea)}
              </h3>
              {idea.isFavorite ? <Star className="h-3.5 w-3.5 fill-blue-500 text-blue-500" /> : null}
            </div>
            <p className="line-clamp-2 text-sm text-zinc-500">
              {idea.document.oneLineSummary || idea.transcript || "In progress…"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge
                className={cn(
                  idea.status === "complete"
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
                )}
              >
                {idea.status}
              </Badge>
              <span className="text-xs text-zinc-400">
                {formatDistanceToNow(new Date(idea.updatedAt), { addSuffix: true })}
              </span>
            </div>
          </div>
          {typeof idea.document.scores?.overall === "number" ? (
            <div className="rounded-2xl bg-zinc-50 px-3 py-2 text-center dark:bg-zinc-800/80">
              <div className="text-lg font-semibold text-blue-600">
                {idea.document.scores.overall.toFixed(1)}
              </div>
              <div className="text-[10px] uppercase tracking-wide text-zinc-400">score</div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}
