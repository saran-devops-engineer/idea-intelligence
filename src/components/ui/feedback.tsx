import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-zinc-200 px-6 py-12 text-center dark:border-zinc-800",
        className,
      )}
    >
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
      {action}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600",
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-zinc-200/80 bg-white/80 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/70",
        className,
      )}
      {...props}
    />
  );
}
