import { LoadingIndicator } from "@/components/ui/feedback";

export function LoadingFallback({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <LoadingIndicator label={label} />
    </div>
  );
}
