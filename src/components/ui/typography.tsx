import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TypographyVariant =
  "display" | "heading" | "title" | "subtitle" | "body" | "caption" | "label";

const variantMap: Record<TypographyVariant, string> = {
  display: "text-4xl font-semibold tracking-tight",
  heading: "text-2xl font-semibold tracking-tight",
  title: "text-lg font-semibold tracking-tight",
  subtitle: "text-base font-medium",
  body: "text-sm leading-relaxed",
  caption: "text-xs text-[var(--muted)]",
  label: "text-xs font-medium uppercase tracking-wide text-[var(--muted)]",
};

const defaultElement: Record<TypographyVariant, ElementType> = {
  display: "h1",
  heading: "h2",
  title: "h3",
  subtitle: "p",
  body: "p",
  caption: "p",
  label: "span",
};

export function Typography({
  variant = "body",
  as,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { variant?: TypographyVariant; as?: ElementType }) {
  const Component = as ?? defaultElement[variant];
  return (
    <Component className={cn(variantMap[variant], className)} {...props}>
      {children}
    </Component>
  );
}
