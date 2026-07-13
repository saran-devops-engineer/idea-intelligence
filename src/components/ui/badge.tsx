import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-[var(--secondary)] text-[var(--foreground)]",
        primary: "bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-[var(--primary)]",
        success: "bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]",
        warning: "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]",
        error: "bg-[color-mix(in_srgb,var(--error)_15%,transparent)] text-[var(--error)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
