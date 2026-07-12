"use client";

import { use } from "react";
import { InterviewChat } from "@/features/interview/interview-chat";
import { Spinner } from "@/components/ui/feedback";
import { useIdea } from "@/hooks/use-ideas";

export default function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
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

  return <InterviewChat idea={idea} />;
}
