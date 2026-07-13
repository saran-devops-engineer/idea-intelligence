"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type ToastVariant = "default" | "success" | "warning" | "error" | "info";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const variantStyles: Record<ToastVariant, string> = {
  default: "border-[var(--border)]",
  success: "border-[color-mix(in_srgb,var(--success)_40%,transparent)]",
  warning: "border-[color-mix(in_srgb,var(--warning)_40%,transparent)]",
  error: "border-[color-mix(in_srgb,var(--error)_40%,transparent)]",
  info: "border-[color-mix(in_srgb,var(--info)_40%,transparent)]",
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      className={cn(
        "pointer-events-auto w-full max-w-sm rounded-2xl border bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] backdrop-blur-md",
        variantStyles[toast.variant ?? "default"],
      )}
      role="status"
      aria-live="polite"
    >
      <p className="text-sm font-medium">{toast.title}</p>
      {toast.description ? (
        <p className="mt-1 text-xs text-[var(--muted)]">{toast.description}</p>
      ) : null}
      <button type="button" className="sr-only" onClick={onDismiss}>
        Dismiss
      </button>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = crypto.randomUUID();
      const next: Toast = { ...toast, id };
      setToasts((prev) => [...prev, next]);
      const duration = toast.duration ?? 4000;
      window.setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end"
        aria-label="Notifications"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
