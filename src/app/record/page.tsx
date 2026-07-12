import { EmptyState } from "@/components/ui/feedback";

export default function RecordPlaceholderPage() {
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Record</h1>
      <EmptyState
        title="Coming in Phase 4"
        description="Voice recording controls will live here. The route exists for navigation structure."
      />
    </main>
  );
}
