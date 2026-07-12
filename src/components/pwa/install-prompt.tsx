"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!event || dismissed) return null;

  return (
    <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-lg rounded-3xl border border-zinc-200 bg-white/95 p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900/95">
      <p className="text-sm font-medium">Install Idea Intelligence</p>
      <p className="mt-1 text-xs text-zinc-500">Add to your home screen for one-tap capture.</p>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          onClick={() => {
            void (async () => {
              await event.prompt();
              setEvent(null);
            })();
          }}
        >
          Install
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
          Not now
        </Button>
      </div>
    </div>
  );
}
