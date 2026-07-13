import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const shellWidth = "w-full max-w-lg md:max-w-2xl lg:max-w-4xl";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        "mx-auto flex min-h-dvh flex-col px-4 sm:px-6 lg:px-8",
        shellWidth,
        "pt-[env(safe-area-inset-top)] pb-[calc(5.5rem+env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </div>
  );
}

export { shellWidth };
