"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mic } from "lucide-react";

export function FloatingRecordButton() {
  return (
    <Link href="/record" aria-label="Quick record" className="fixed bottom-24 right-5 z-30">
      <motion.div
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.04 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_12px_40px_rgba(37,99,235,0.45)]"
      >
        <Mic className="h-7 w-7" />
      </motion.div>
    </Link>
  );
}
