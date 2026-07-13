"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FabProps {
  href: string;
  icon: LucideIcon;
  label: string;
  className?: string;
}

export function Fab({ href, icon: Icon, label, className }: FabProps) {
  return (
    <Link href={href} aria-label={label} className={cn("fixed right-5 bottom-24 z-30", className)}>
      <motion.div
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.04 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-lg)]"
      >
        <Icon className="h-7 w-7" aria-hidden />
      </motion.div>
    </Link>
  );
}
