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
