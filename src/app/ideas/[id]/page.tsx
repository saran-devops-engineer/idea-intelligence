"use client";

import { use } from "react";
import { IdeaDetail } from "@/features/ideas/idea-detail";
import { Spinner } from "@/components/ui/feedback";
import { useIdea } from "@/hooks/use-ideas";

export default function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const idea = useIdea(id);

  if (idea === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (!idea) {
    return <p className="text-sm text-zinc-500">Idea not found.</p>;
  }

  return <IdeaDetail idea={idea} />;
}
