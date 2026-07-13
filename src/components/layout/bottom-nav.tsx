"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, Mic, Search, Settings } from "lucide-react";
import { shellWidth } from "@/components/layout/app-shell";
import { NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/utils";

const icons = {
  Home,
  Library,
  Record: Mic,
  Search,
  Settings,
} as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
    >
      <ul className={cn("mx-auto grid grid-cols-5 gap-0.5 px-1 py-1.5", shellWidth)}>
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = icons[item.label];
          const isRecord = item.label === "Record";

          return (
            <li key={item.href} className="flex justify-center">
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[10px] font-medium transition-colors",
                  active ? "text-[var(--primary)]" : "text-[var(--muted)]",
                  isRecord && "relative -mt-3",
                )}
                aria-current={active ? "page" : undefined}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-2xl transition-colors",
                    isRecord &&
                      "h-11 w-11 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-md)]",
                    active && !isRecord && "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]",
                  )}
                >
                  <Icon className={cn("h-5 w-5", isRecord && "h-5 w-5")} aria-hidden />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
