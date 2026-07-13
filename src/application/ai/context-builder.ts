import type { Idea } from "@/domain/entities/idea";
import type { Conversation, ConversationMessage } from "@/domain/entities/conversation";
import type { Transcript } from "@/domain/entities/transcript";
import type { AppSettings } from "@/domain/entities/settings";
import type { Tag, Category } from "@/domain/entities/taxonomy";
import type { ChatMessage } from "@/domain/ports/ai-providers-llm";
import type { InterviewDepth } from "@/domain/schemas/interview";
import { promptManager } from "@/infrastructure/ai/prompts/prompt-manager";

export interface InterviewContextInput {
  idea: Idea;
  transcript: Transcript | null;
  conversation: Conversation | null;
  settings: AppSettings;
  tags: Tag[];
}

export class ContextBuilder {
  buildInterviewMessages(input: InterviewContextInput): ChatMessage[] {
    const depth = input.settings.interviewDepth;
    const transcriptText = input.transcript?.text ?? input.transcript?.rawText ?? "";
    const assistantTurns =
      input.conversation?.messages.filter((m) => m.role === "assistant").length ?? 0;

    const messages: ChatMessage[] = [
      { role: "system", content: promptManager.getSystemPrompt("interview_system") },
      {
        role: "user",
        content: promptManager.buildInterviewUserContext({
          transcript: transcriptText,
          depth,
          assistantTurns,
        }),
      },
    ];

    if (input.idea.title || input.idea.summary) {
      messages.push({
        role: "user",
        content: [
          "Idea metadata:",
          `Title: ${input.idea.title}`,
          `Summary: ${input.idea.summary || "(none)"}`,
          input.tags.length ? `Tags: ${input.tags.map((t) => t.name).join(", ")}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      });
    }

    const history = input.conversation?.messages ?? [];
    for (const message of history) {
      if (message.role === "system") continue;
      messages.push({
        role: message.role,
        content: message.content,
      });
    }

    return messages;
  }

  conversationToApiPayload(messages: ConversationMessage[]) {
    return messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    }));
  }

  depthFromSettings(settings: AppSettings): InterviewDepth {
    return settings.interviewDepth;
  }

  buildGenerationMessages(input: {
    idea: Idea;
    transcript: Transcript | null;
    conversation: Conversation | null;
    tags: Tag[];
    category: Category | null;
  }): ChatMessage[] {
    const transcriptText = input.transcript?.text ?? input.transcript?.rawText ?? "";
    const interview = (input.conversation?.messages ?? []).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const messages: ChatMessage[] = [
      { role: "system", content: promptManager.getSystemPrompt("generation_system") },
      {
        role: "user",
        content: promptManager.buildGenerationUserContext({
          transcript: transcriptText,
          interview,
          ideaTitle: input.idea.title,
          ideaSummary: input.idea.summary,
        }),
      },
    ];

    if (input.category?.name) {
      messages.push({
        role: "user",
        content: `Suggested category: ${input.category.name}`,
      });
    }
    if (input.tags.length) {
      messages.push({
        role: "user",
        content: `Existing tags: ${input.tags.map((t) => t.name).join(", ")}`,
      });
    }

    return messages;
  }

  buildQualityReviewMessages(
    document: import("@/domain/entities/knowledge-document").KnowledgeDocument,
  ): ChatMessage[] {
    return [
      { role: "system", content: promptManager.getSystemPrompt("quality_review_system") },
      {
        role: "user",
        content: `Review and improve this knowledge document JSON:\n${JSON.stringify(document)}`,
      },
    ];
  }
}
