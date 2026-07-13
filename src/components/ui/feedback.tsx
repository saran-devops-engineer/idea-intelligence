import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]",
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function LoadingIndicator({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8" role="status">
      <Spinner />
      <span className="text-sm text-[var(--muted)]">{label}</span>
    </div>
  );
}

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
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--border)] px-6 py-12 text-center",
        className,
      )}
    >
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      <p className="max-w-sm text-sm text-[var(--muted)]">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-[color-mix(in_srgb,var(--error)_25%,transparent)] bg-[color-mix(in_srgb,var(--error)_6%,transparent)] px-6 py-10 text-center"
      role="alert"
    >
      <h2 className="text-base font-semibold text-[var(--error)]">{title}</h2>
      <p className="max-w-sm text-sm text-[var(--muted)]">{description}</p>
      {action}
    </div>
  );
}
