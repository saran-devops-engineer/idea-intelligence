import { cn } from "@/lib/utils";

export function Avatar({
  initials,
  src,
  alt = "",
  size = "md",
  className,
}: {
  initials?: string;
  src?: string;
  alt?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- Avatar accepts arbitrary URLs in Phase 2
      <img src={src} alt={alt} className={cn("rounded-full object-cover", sizeClass, className)} />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-[var(--secondary)] font-medium text-[var(--foreground)]",
        sizeClass,
        className,
      )}
      aria-hidden={!alt}
    >
      {initials ?? "?"}
    </div>
  );
}
