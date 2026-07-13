import { KnowledgeScreen } from "@/features/knowledge/knowledge-screen";

interface KnowledgePageProps {
  params: Promise<{ id: string }>;
}

export default async function KnowledgePage({ params }: KnowledgePageProps) {
  const { id } = await params;
  return <KnowledgeScreen ideaId={id} />;
}
