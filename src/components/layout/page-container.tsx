import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const sizes = {
  default: "max-w-lg md:max-w-2xl",
  wide: "max-w-3xl lg:max-w-5xl",
} as const;

export function PageContainer({
  children,
  className,
  size = "default",
}: {
  children: ReactNode;
  className?: string;
  size?: keyof typeof sizes;
}) {
  return <div className={cn("mx-auto w-full", sizes[size], className)}>{children}</div>;
}
