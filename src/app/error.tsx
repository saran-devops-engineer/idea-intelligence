"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <h2 className="text-lg font-semibold">Something broke</h2>
      <p className="max-w-sm text-sm text-zinc-500">{error.message}</p>
      <Button type="button" onClick={reset}>
        Retry
      </Button>
    </div>
  );
}
