import { cn } from "@/lib/utils";

export function Divider({ className, label }: { className?: string; label?: string }) {
  if (label) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <div className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs text-[var(--muted)]">{label}</span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>
    );
  }
  return <div className={cn("h-px w-full bg-[var(--border)]", className)} role="separator" />;
}
