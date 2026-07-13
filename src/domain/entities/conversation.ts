import type { ConversationId, IdeaId } from "@/domain/types/ids";

export type ConversationRole = "assistant" | "user" | "system";

export interface ConversationMessage {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: string;
}

/** AI interview thread bound to an idea. */
export interface Conversation {
  id: ConversationId;
  /** Session identifier — equals `id` for v1; reserved for multi-tab sync. */
  sessionId: string;
  ideaId: IdeaId;
  messages: ConversationMessage[];
  progress: number;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
}
