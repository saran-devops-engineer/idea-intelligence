"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function AudioLevelMeter({
  level,
  active,
  className,
}: {
  level: number;
  active: boolean;
  className?: string;
}) {
  const bars = 24;
  return (
    <div
      className={cn("flex h-16 items-end justify-center gap-1", className)}
      role="img"
      aria-label={active ? "Audio level meter" : "Audio level meter inactive"}
    >
      {Array.from({ length: bars }).map((_, i) => {
        const threshold = i / bars;
        const height = active && level > threshold ? 12 + (level - threshold) * 48 : 8;
        return (
          <motion.div
            key={i}
            className="w-1 rounded-full bg-[var(--primary)]"
            animate={{ height }}
            transition={{ duration: 0.1 }}
            style={{ opacity: active ? 0.4 + level * 0.6 : 0.2 }}
          />
        );
      })}
    </div>
  );
}
