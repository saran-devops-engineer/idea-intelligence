# AI Orchestrator Architecture (Phase 6)

## Product Philosophy

Idea Intelligence is an **AI Thinking Operating System**, not a voice note organizer.

```
Capture → Understand → Interview → Challenge Assumptions → Discover Gaps
→ Refine Thinking → [Phase 7: Structure] → Score → Improve → Plan → Relate → Store
```

Phase 6 implements **Understand → Interview → Discover Gaps**. The AI acts as an experienced product strategist — not a generic chatbot.

## Orchestrator Stack

```mermaid
flowchart TB
  UI[Interview UI]
  IS[InterviewService]
  IE[InterviewEngine]
  AO[AiOrchestratorService]
  PM[PromptManager]
  CB[ContextBuilder]
  CM[ConversationManager]
  RV[ResponseValidator]
  RF[RetryFallbackManager]
  TC[TokenCostTracker]
  SM[SessionMemory]
  PR[ProviderRegistry]
  API["/api/interview"]

  UI --> IS --> IE --> AO
  AO --> PM
  AO --> CB
  IE --> CM
  AO --> RV
  AO --> RF
  AO --> TC
  AO --> SM
  AO --> PR
  AO --> API
  API --> PR
```

**Rule:** UI and features never call LLM providers directly.

## Component Responsibilities

| Component               | Role                                                                      |
| ----------------------- | ------------------------------------------------------------------------- |
| `AiOrchestratorService` | Central entry — prompts, provider selection, retry, validation, telemetry |
| `PromptManager`         | Versioned prompt modules (`PROMPT_VERSION = 2`)                           |
| `ContextBuilder`        | Assembles transcript, idea metadata, tags, settings, conversation history |
| `ConversationManager`   | Session lifecycle, message append, timeout, resume                        |
| `InterviewEngine`       | Adaptive interview loop — next question, completeness, persistence        |
| `ResponseValidator`     | Zod validation of all LLM JSON                                            |
| `RetryFallbackManager`  | Retry transient failures; fallback to `mock`                              |
| `TokenCostTracker`      | Input/output tokens, latency, estimated USD cost                          |
| `SessionMemory`         | In-session notes (not long-term memory)                                   |

## Interview Turn Contract

```json
{
  "done": false,
  "question": "Who experiences this problem most acutely?",
  "progress": 40,
  "rationale": "Audience still unclear from transcript",
  "missingSlots": ["audience", "mvp"]
}
```

Validated by `interviewTurnSchema`. Depth limits: light ≤3, standard ≤6, deep ≤8 questions.

## Provider Architecture

| Provider    | Client                  | Server              |
| ----------- | ----------------------- | ------------------- |
| `mock`      | Local `MockLlmProvider` | Registry            |
| `openai`    | `/api/interview` proxy  | `OpenAILlmProvider` |
| `anthropic` | API proxy               | Stub (Phase 6+)     |
| `gemini`    | API proxy               | Stub                |
| `ollama`    | API proxy               | Stub                |

API keys remain server-side via `EnvConfigService`.

## Status Flow

```
transcript completed → idea.status = interviewing
interview in progress → conversation.progress updates
interview done → conversation.isComplete = true (Phase 7 generates document)
```

## Security

- Prompts built server-side for proxied providers
- No secrets in client logs or IndexedDB
- All LLM output schema-validated before persistence
- JSON repair uses mock provider only (no extra API spend)

## Future Extension Points

- Phase 7: `task: "generation"` through same orchestrator
- Streaming responses (orchestrator result stream adapter)
- Anthropic/Gemini/Ollama full adapters
- Persistent AI memory layer
- Embeddings / semantic search (Phase 8+)

## ADR

See [ADR-025](./19-Technical-Decisions-Log.md#adr-025-ai-orchestrator--interview-engine-phase-6).
