# Phase 1 — Requirement Validation & Plan

**Date:** 2026-07-12  
**Role:** Technical Lead  
**Status:** Approved for implementation (this document)

---

## Step 1 — Requirement Validation

### Findings

| Area            | Finding                                                                                                                                    | Decision                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Premature code  | Repo already contains Phases 2–10 feature UI, API routes, interview/generate services                                                      | **Reset to foundation.** Keep architecture intent; remove business logic so Phase 1 gates are honest                           |
| Schema conflict | ADK `04` embedded interview on Idea; Phase 1 mandate lists Conversation, Transcript, AIAnalysis, Tag, Category, VersionHistory, Attachment | **Normalize Dexie stores** per Phase 1. Document as ADR-018. Application layer will compose these later                        |
| Scoring names   | PRD mixes Idea Score / AI Quality Score / Feasibility etc.                                                                                 | Domain types include full score shape; no scoring logic in Phase 1                                                             |
| PWA lib         | `next-pwa` vs manual SW                                                                                                                    | **Manual SW + manifest in Phase 1** (Next 16 friendly). Re-evaluate `next-pwa`/Serwist in Phase 11 if needed (ADR-017 refined) |
| pnpm            | package.json was npm-oriented                                                                                                              | Switch to **pnpm**; generate `pnpm-lock.yaml`                                                                                  |
| Husky           | Optional in prompt                                                                                                                         | **Add husky + lint-staged** — cheap quality gate for long-term DX                                                              |
| Feature screens | Phase 1 forbids them                                                                                                                       | App shell + placeholder route frames only                                                                                      |
| DI              | “where appropriate”                                                                                                                        | Lightweight factory/`createContainer` — avoid heavy DI frameworks for a PWA                                                    |

### Improvements vs original docs

1. **Normalized IndexedDB** for conversations/transcripts/attachments → clearer sync/export later.
2. **AppError taxonomy** centralized before features grow.
3. **Config service** single source for public env.
4. **Logger port** (console impl now; swap later).

---

## Step 2 — Phase 1 Plan

### Understanding

Phase 1 = **load-bearing skeleton**: tooling, layers, Dexie schema, provider/repository ports, app shell, PWA installability, quality gates. No capture/interview/search product behavior.

### Will implement

- pnpm + Next App Router + TS strict + Tailwind + ESLint + Prettier + EditorConfig + Husky/lint-staged
- Clean Architecture folders
- Ports: LLM, Speech, repositories, logger, config, errors
- Dexie schema for mandated entities
- Theme provider + shell layout + nav + error/loading/empty primitives
- PWA manifest, SW, offline page, icons
- `.env.example`
- Foundation unit tests
- ADR updates

### Will NOT implement

- Recording / STT / Interview / Generation / Search features
- Real OpenAI/Claude calls
- Business use-cases
- shadcn full CLI catalog (minimal primitives only)
- Phase 2 design-system polish beyond shell tokens

### Risks

| Risk                                          | Mitigation                                            |
| --------------------------------------------- | ----------------------------------------------------- |
| Deleting premature features feels like “loss” | They violated phase gates; re-implement cleanly later |
| Normalized schema vs old embedded docs        | ADR-018; update `04-Database-Design.md`               |
| SW + Next 16 quirks                           | Simple network/cache SW; bypass `/api`                |

### Assumptions

- Personal single-user; no auth
- Vercel Node LTS
- Icons as SVG acceptable for Phase 1 installability

### Dependencies

Node LTS, pnpm, existing ADK docs `01`–`19`.

### Deliverables

Runnable shell app; green `pnpm lint|type-check|test|build`; commit-ready foundation.

### Why this approach

A false foundation (features without gates) creates irreversible coupling. Resetting now is cheaper than refactoring entangled UI↔Dexie↔AI later.
