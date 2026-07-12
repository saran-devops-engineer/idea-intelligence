import { EmptyState } from "@/components/ui/feedback";

export default function SearchPlaceholderPage() {
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Search</h1>
      <EmptyState
        title="Coming in Phase 8"
        description="Keyword, semantic, and AI-assisted search will be built on the repository layer."
      />
    </main>
  );
}
