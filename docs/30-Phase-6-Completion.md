# Phase 6 Completion — AI Orchestrator & Interview Engine

## Delivered

### AI Platform

- `AiOrchestratorService` — central AI entry with retry, validation, telemetry
- `PromptManager` + `interview-prompts.ts` — versioned prompt library
- `ContextBuilder` — transcript + metadata + history assembly
- `ConversationManager` — session lifecycle, timeout, resume
- `InterviewEngine` + `InterviewService` — adaptive interview loop
- `ResponseValidator` — Zod validation + JSON repair pass
- `RetryFallbackManager` — retry + mock fallback
- `TokenCostTracker` + `AiInteractionLog` (Dexie v5)
- `SessionMemory` — session-scoped memory

### Providers

- `MockLlmProvider` — deterministic offline interview turns
- `OpenAILlmProvider` — server-side chat completions
- Stubs for Anthropic, Gemini, Ollama
- `POST /api/interview` — server proxy with telemetry

### UI

- `/ideas/[id]/interview` — chat-style interview screen
- Progress bar, thinking indicator, retry, cancel
- Settings: LLM provider, interview depth, offline mode
- Home/Library links to interview when transcript ready

### Integration

- Transcription completion → `idea.status = interviewing`
- Conversation persistence in Dexie
- Seed data compatible

### Tests

- Context builder, response validator, interview engine, mock LLM

### Documentation

- [29-AI-Orchestrator-Architecture.md](./29-AI-Orchestrator-Architecture.md)
- [ADR-025](./19-Technical-Decisions-Log.md#adr-025-ai-orchestrator--interview-engine-phase-6)

## Not Built (Phase 6 boundary)

- Structured idea generation (Phase 7)
- Embeddings / semantic search
- Streaming UI (structure ready)
- Full Anthropic/Gemini/Ollama adapters

## Quality Gates

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

## Suggested Commit Message

```
Build Phase 6 AI orchestrator and intelligent interview engine.

Add orchestration layer, prompt library, context builder, conversation manager, mock/OpenAI LLM providers, interview API route, telemetry, and interview UI integrated with the speech-to-text pipeline.
```

## Risks Before Phase 7

| Risk                            | Mitigation                                                        |
| ------------------------------- | ----------------------------------------------------------------- |
| Generation coupled to interview | Route Phase 7 through same orchestrator with `task: "generation"` |
| Provider stubs in production    | Default to `mock` in dev; document env keys for OpenAI            |
| Context window growth           | Trim history in ContextBuilder before Phase 7 long sessions       |
| Interview quality with mock     | Swap to OpenAI via Settings for real strategizing                 |

## Stop Condition

Phase 6 complete. **Do not begin Phase 7** until explicit approval.
