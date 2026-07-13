"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

export function Snackbar({
  message,
  action,
  onDismiss,
  className,
}: {
  message: string;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-md)] backdrop-blur-md md:max-w-2xl lg:max-w-4xl",
        className,
      )}
    >
      <p className="min-w-0 flex-1 text-sm">{message}</p>
      <div className="flex shrink-0 items-center gap-2">
        {action}
        {onDismiss ? (
          <IconButton aria-label="Dismiss" onClick={onDismiss}>
            <X className="h-4 w-4" />
          </IconButton>
        ) : null}
      </div>
    </div>
  );
}
