"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Send } from "lucide-react";
import type { Idea } from "@/domain/entities/idea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress, Spinner } from "@/components/ui/feedback";
import {
  appendInterviewMessage,
  finalizeIdea,
} from "@/hooks/use-ideas";
import { useApp } from "@/providers/app-provider";

export function InterviewChat({ idea }: { idea: Idea }) {
  const router = useRouter();
  const { settings } = useApp();
  const [input, setInput] = useState("");
  const [progress, setProgress] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bootstrapped = useRef(false);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [idea.interview.length]);

  useEffect(() => {
    if (bootstrapped.current) return;
    if (idea.interview.length > 0) return;
    bootstrapped.current = true;
    void askNext([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idea.id]);

  async function askNext(interview = idea.interview) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: idea.transcript,
          interview,
          depth: settings.interviewDepth,
          provider: settings.offlineMode ? "mock" : settings.llmProvider,
        }),
      });
      const data = (await res.json()) as {
        done?: boolean;
        question?: string;
        progress?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Interview failed");

      setProgress(data.progress ?? progress);

      if (data.done) {
        await generate(interview);
        return;
      }

      if (data.question) {
        await appendInterviewMessage(idea.id, "assistant", data.question);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Interview failed");
    } finally {
      setBusy(false);
    }
  }

  async function generate(interview = idea.interview) {
    setBusy(true);
    setStatusGenerating();
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: idea.transcript,
          interview,
          provider: settings.offlineMode ? "mock" : settings.llmProvider,
          includeEmbedding: true,
        }),
      });
      const data = (await res.json()) as {
        document?: Idea["document"];
        embedding?: number[];
        error?: string;
      };
      if (!res.ok || !data.document) throw new Error(data.error || "Generation failed");

      // document is full IdeaDocument from API
      await finalizeIdea(idea.id, data.document as never, data.embedding);
      router.replace(`/ideas/${idea.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
      setBusy(false);
    }
  }

  function setStatusGenerating() {
    setProgress(95);
  }

  async function submitAnswer(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");
    const updated = await appendInterviewMessage(idea.id, "user", content);
    await askNext(updated.interview);
  }

  async function startVoiceAnswer() {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser. Type your answer instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setError("Voice capture failed. Try typing instead.");
    recognition.start();
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] w-full max-w-lg flex-col">
      <div className="mb-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">AI Interview</span>
          <span className="text-zinc-400">{progress}%</span>
        </div>
        <Progress value={progress} />
      </div>

      <div ref={scrollerRef} className="flex-1 space-y-3 overflow-y-auto pb-4">
        <div className="rounded-3xl bg-zinc-100/80 p-4 text-sm text-zinc-600 dark:bg-zinc-900">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">Transcript</p>
          <p className="leading-relaxed">{idea.transcript}</p>
        </div>

        <AnimatePresence initial={false}>
          {idea.interview.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-white shadow-sm dark:bg-zinc-900"
                }`}
              >
                {m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {busy ? (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <Spinner /> Thinking…
          </div>
        ) : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </div>

      <form
        className="flex items-center gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800"
        onSubmit={(e) => {
          e.preventDefault();
          void submitAnswer(input);
        }}
      >
        <Button type="button" variant="ghost" size="icon" onClick={() => void startVoiceAnswer()} aria-label="Voice answer">
          <Mic className="h-5 w-5" />
        </Button>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Answer…"
          disabled={busy}
        />
        <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}