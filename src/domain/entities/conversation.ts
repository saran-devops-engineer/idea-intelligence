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
  ideaId: IdeaId;
  messages: ConversationMessage[];
  progress: number;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
}
