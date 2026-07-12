"use client";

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
      <button
        type="button"
        className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-medium text-white"
        onClick={reset}
      >
        Retry
      </button>
    </div>
  );
}
