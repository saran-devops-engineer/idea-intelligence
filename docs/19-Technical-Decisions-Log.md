# 19 — Technical Decisions Log (ADRs)

---

### ADR-001 — PWA on Vercel, not native stores

Personal installable web app; faster iteration; iOS install is manual.

### ADR-002 — Offline-first Dexie source of truth

Survive refresh without accounts; multi-device via export/import in v1.

### ADR-003 — Clean Architecture + ports

Replace LLM/STT/storage without UI rewrites.

### ADR-004 — Server API routes for AI

Secrets never in client; Offline mock for zero-key loop.

### ADR-005 — Interview before finalize

Core differentiator vs notes apps.

### ADR-006 — Zod at all boundaries

Model output + imports are untrusted.

### ADR-007 — Provider switch via config

OpenAI first; Claude/Gemini/Ollama abstract-ready; no domain hardcoding.

### ADR-008 — Hybrid + AI-assisted search

Fuse + embeddings + optional query expansion (“DevOps reminder”).

### ADR-009 — pnpm + Node LTS

ADK/Vercel standard.

### ADR-010 — Favorite + Pin + Archive

Distinct user intents.

### ADR-011 — Replace-all import v1

Simple backups; confirm destructive; merge later.

### ADR-012 — Mock provider first-class

Demo/dev/resilience without keys; schema-complete outputs required.

### ADR-013 — Relation types beyond similarity

similar | duplicate | merge | follow-up.

### ADR-014 — Phase quality gates mandatory

No advance on failing lint/type-check/test/build.

### ADR-015 — No third-party analytics v1

Privacy for personal idea corpus.

### ADR-016 — Vercel AI SDK allowed behind ports

Use for ergonomics; keep `LlmProvider` interface as boundary.

### ADR-017 — next-pwa or equivalent SW strategy

PWA installability required; choose maintained approach compatible with Next version.

### ADR-018 — Normalized Dexie schema (Phase 1)

Phase 1 mandates separate stores: Idea, Conversation, Transcript, AIAnalysis, Tag, Category, Settings, VersionHistory, Attachment.  
Earlier prototype embedded interview/messages on Idea. We adopt the normalized schema now for sync/export clarity and to match the Phase 1 mandate. Application services will join these records in later phases.

### ADR-019 — Manual service worker in Phase 1

Use a hand-rolled `public/sw.js` + manifest instead of `next-pwa` for Next 16 compatibility and simplicity. Revisit Serwist/`next-pwa` in Phase 11 if caching needs grow.

### ADR-020 — Reset premature feature code before Phase 1 gates

Prototype feature screens/APIs are removed so Phase 1 delivers an honest foundation. Features return in Phases 3–10 under quality gates.

### ADR-021 — Theme in localStorage for presentation (Phase 2)

Theme toggle uses `localStorage` for synchronous, flash-free apply in the UI shell. Dexie `settings` store remains for provider preferences and future unified sync.

### ADR-022 — Normalized Idea fields + read models (Phase 3)

`transcript`, `rawTranscript`, and scores live in related stores (`transcripts`, `analyses`) per ADR-018. UI list cards use `IdeaCardView` read models assembled in the application layer. `lastViewedAt` added to `ideas` for recency ranking.

### ADR-023 — Attachment Storage Layer (Phase 4)

All binary media flows through `AttachmentStorageService` with typed sub-stores (`audio`, `image`, `document`). Voice recordings are the first consumer; STT and export read blobs via `AudioStorage` without touching capture code.

### ADR-024 — Speech-to-Text Engine (Phase 5)

**Decision:** Introduce a provider-agnostic speech pipeline with queue, normalization, versioning, and server-proxied secrets.

**Context:** Phase 4 persists audio but does not transcribe. Phase 5 must convert recordings to structured transcripts without coupling to Whisper, browser APIs, or future Gemini/local models.

**Architecture:**

- `SpeechProvider` port returns `TranscribeResult` (raw text, language, confidence, duration).
- `TranscriptionService` orchestrates validation → queue → provider → normalize → repository.
- Server providers (`openai-whisper`) run only in `/api/transcribe`; client uses `ProviderRegistry` for `mock`/`browser`.
- Dexie v4 adds `transcriptionQueue` and `transcriptVersions` stores.
- Idea status moves `recording` → `transcribing` during STT, then back to `recording` with `transcript.status = completed` until Phase 6 interview flow.

**Consequences:**

- Switching STT vendors is configuration-only.
- Offline queue preserves audio; jobs drain on reconnect.
- Transcript edit UI deferred; version history schema is ready.
- Phase 6 should add an **AI Orchestrator** (documented, not built in Phase 5) before LLM features.

### ADR-025 — AI Orchestrator & Interview Engine (Phase 6)

**Decision:** Introduce a first-class AI Orchestrator between UI and all LLM providers, with Interview Engine as the first consumer.

**Context:** Phase 5 delivers transcripts. Phase 6 must understand ideas through adaptive interviews without scattering LLM calls across UI components.

**Architecture:**

- `AiOrchestratorService` owns provider selection, prompts, retry, Zod validation, token/cost telemetry.
- `InterviewEngine` drives the adaptive question loop; `ConversationManager` persists threads.
- `PromptManager` centralizes versioned prompts (`PROMPT_VERSION = 2`).
- Client uses local `mock` or proxies to `/api/interview` for server providers.
- Dexie v5 adds `aiLogs` for diagnostics.
- Post-transcription idea status → `interviewing`.

**Consequences:**

- Phase 7 generation, scoring, and search reuse the orchestrator with new `task` types.
- UI never imports provider SDKs.
- Mock provider enables full offline development loop.

### ADR-026 — Structured Knowledge Engine (Phase 7)

**Decision:** Introduce a dedicated Knowledge Compiler that transforms interview context into versioned `KnowledgeDocument` output — not summaries.

**Context:** Phase 6 collects interview context. Phase 7 is the product's primary output: structured, editable knowledge understandable years later.

**Architecture:**

- `KnowledgeCompiler` owns the full pipeline: context → generation → quality review → Zod validation → persist → version.
- `KnowledgeDocument` replaces the flat `IdeaDocumentDraft` shape (deprecated alias retained).
- `KnowledgeVersion` table (Dexie v6) stores immutable snapshots for history/diff/rollback.
- `AIAnalysis.document` holds the current canonical document; versions hold history.
- Client mock path uses orchestrator; server providers use `POST /api/generate`.
- Quality review is a second orchestrator pass (`task: quality_review`).
- Unknown interview gaps use explicit sentinel text — no hallucinated fill.

**Consequences:**

- Phase 8 scoring/search/graph extend without changing compiler contract.
- Section regeneration and comparison UI can layer on version snapshots.
- Embeddings field reserved on `AIAnalysis` but not populated in Phase 7.

---

## Deferred

| Topic                  | Default now            |
| ---------------------- | ---------------------- |
| Encrypted sync         | Out of scope           |
| Local Whisper          | Future speech provider |
| Shared-secret API lock | Optional if URL public |

| Version | Date       |
| ------- | ---------- |
| 2.0     | 2026-07-12 |
