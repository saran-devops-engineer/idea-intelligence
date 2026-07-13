# Agent Handoff Context — Idea Intelligence

**Purpose:** Onboard a fresh Cursor session (new machine, new chat, no prior memory).  
**Read this first** before implementing new phases or making architectural changes.

Last updated: 2026-07-13

---

## One-line summary

Mobile-first **PWA** that turns **voice recordings → transcripts → AI interviews → structured, versioned knowledge documents** — local-first (IndexedDB/Dexie), Clean Architecture, Next.js App Router.

---

## Current implementation status

| Phase | Name                             | Status                                            |
| ----- | -------------------------------- | ------------------------------------------------- |
| 1     | Project Foundation               | ✅ Complete                                       |
| 2     | Design System                    | ✅ Complete                                       |
| 3     | Home Screen                      | ✅ Complete                                       |
| 4     | Voice Recording                  | ✅ Complete                                       |
| 5     | Speech-to-Text                   | ✅ Complete                                       |
| 6     | AI Orchestrator & Interview      | ✅ Complete                                       |
| 7     | Structured Knowledge Engine      | ✅ Complete                                       |
| 8     | Search (semantic, embeddings)    | ⛔ **Not started — await explicit user approval** |
| 9+    | Related ideas, export, PWA, etc. | ⛔ Not started                                    |

**Stop rule:** Complete each phase and **STOP**. Do not begin the next phase until the user explicitly approves.

---

## Product philosophy

- **Do not summarize** — reconstruct the user's thinking.
- Knowledge documents must be understandable **months or years later** without the original recording.
- Unknown interview gaps → `"Unknown — not discussed in interview."` (no hallucinated fill).
- UI never calls LLM providers directly — always through orchestrator or API routes.

---

## Architecture (Clean Architecture)

```
src/
  domain/          entities, schemas (Zod), ports, errors
  application/     services, use-cases (compiler, interview, transcription)
  infrastructure/  Dexie, AI providers, API routes, DI container
  features/        UI screens + hooks (interview, knowledge, recording, shell)
  app/             Next.js routes + /api/*
```

**DI entry:** `getAppContainer()` → `createApplicationServices()` in `src/infrastructure/di/container.ts`

**Database:** Dexie `idea-intelligence-v1`, **version 6** (`knowledgeVersions` table). See `src/infrastructure/db/dexie.ts`.

---

## Key pipelines

### Capture → Transcribe → Interview → Knowledge

```
Record audio → TranscriptionService → transcript in Dexie
  → idea.status = interviewing
  → InterviewService / InterviewEngine (mock or POST /api/interview)
  → conversation.isComplete = true
  → KnowledgeService.generate() / KnowledgeCompiler
  → AIAnalysis + KnowledgeVersion + idea.status = complete
  → UI: /ideas/[id]/knowledge
```

### Phase 7 core files

| Area          | Path                                                                           |
| ------------- | ------------------------------------------------------------------------------ |
| Schema        | `src/domain/schemas/knowledge.ts`, `src/domain/entities/knowledge-document.ts` |
| Compiler      | `src/application/knowledge/knowledge-compiler.ts`                              |
| Service       | `src/application/services/knowledge-service.ts`                                |
| API           | `src/app/api/generate/route.ts`                                                |
| UI            | `src/features/knowledge/knowledge-screen.tsx`                                  |
| Versions repo | `DexieKnowledgeVersionRepository` in `dexie-repositories.ts`                   |
| Docs          | `docs/31-Knowledge-Engine-Architecture.md`, `docs/32-Phase-7-Completion.md`    |
| ADR           | ADR-026 in `docs/19-Technical-Decisions-Log.md`                                |

### Phase 6 core files

| Area         | Path                                                                       |
| ------------ | -------------------------------------------------------------------------- |
| Orchestrator | `src/application/ai/ai-orchestrator.ts`                                    |
| Interview    | `src/application/ai/interview-engine.ts`, `interview-service.ts`           |
| API          | `src/app/api/interview/route.ts`                                           |
| UI           | `src/features/interview/interview-screen.tsx`                              |
| Docs         | `docs/29-AI-Orchestrator-Architecture.md`, `docs/30-Phase-6-Completion.md` |

---

## Routes

| Route                   | Purpose                           |
| ----------------------- | --------------------------------- |
| `/`                     | Home                              |
| `/record`               | Voice capture                     |
| `/library`              | Idea library                      |
| `/ideas/[id]/interview` | AI interview                      |
| `/ideas/[id]/knowledge` | Structured knowledge document     |
| `/api/transcribe`       | Server STT proxy                  |
| `/api/interview`        | Server LLM interview proxy        |
| `/api/generate`         | Server knowledge generation proxy |

---

## User preferences (honor in all sessions)

1. **Do not git commit** unless the user explicitly asks.
2. **Do not push** unless explicitly asked.
3. **Do not run** `pnpm lint`, `type-check`, `test`, `build` unless asked — but fix issues if pre-commit hooks fail.
4. **Minimize scope** — focused diffs, match existing conventions.
5. **Next.js:** Read `node_modules/next/dist/docs/` — this is NOT standard Next.js (see `AGENTS.md`).

---

## Quality gates (before merge / release)

```bash
pnpm lint && pnpm type-check && pnpm test && pnpm build
```

Pre-commit uses **lint-staged** (eslint --fix + prettier). Known ESLint rule: `react-hooks/set-state-in-effect` — do not call functions that synchronously `setState` from `useEffect`; use inline async IIFE and set state only after `await`.

---

## Environment & setup (new machine)

```bash
git clone <your-repo-url>
cd idea-intelligence
pnpm install
cp .env.example .env.local   # if exists — add OPENAI_API_KEY etc. for server routes
pnpm dev
```

- Data lives in **browser IndexedDB** (not in git).
- Server API keys go in **environment variables**, never in the client DB.
- Seed data runs in dev via `seedProductionDatabase` (see `use-shell-data.ts`).

---

## What is explicitly NOT built (Phase 7 boundary)

- Semantic search, embeddings, knowledge graph
- Version comparison UI, rollback UI
- Section-by-section AI regeneration (data model ready)
- Markdown/PDF export (UI placeholders only)
- Collaborative editing

Phase 8 would add search — **do not start without approval**.

---

## Authoritative documentation index

| Topic             | Doc                                        |
| ----------------- | ------------------------------------------ |
| Master index      | `docs/README.md`                           |
| Roadmap           | `docs/18-Development-Roadmap.md`           |
| ADRs              | `docs/19-Technical-Decisions-Log.md`       |
| DB schema         | `docs/04-Database-Design.md`               |
| Speech            | `docs/27-Speech-Architecture.md`           |
| AI orchestrator   | `docs/29-AI-Orchestrator-Architecture.md`  |
| Knowledge engine  | `docs/31-Knowledge-Engine-Architecture.md` |
| Phase completions | `docs/26` through `docs/32`                |

---

## How to resume work in a new Cursor chat

Paste or @-reference this file:

```
Read docs/33-Agent-Handoff-Context.md and docs/32-Phase-7-Completion.md.
Phase 7 is complete. Await my approval before Phase 8.
```

For a specific task:

```
@docs/33-Agent-Handoff-Context.md Implement [X] following existing conventions.
```

---

## What does NOT transfer to a new machine automatically

| Item                    | Transfers? | How to retain                                       |
| ----------------------- | ---------- | --------------------------------------------------- |
| Code on GitHub          | ✅         | `git clone`                                         |
| This handoff doc        | ✅         | In repo                                             |
| Phase docs / ADRs       | ✅         | In repo                                             |
| Cursor **chat history** | ❌         | Export chat manually if needed; or rely on this doc |
| Cursor **user rules**   | ⚠️         | Sync if logged into same Cursor account             |
| IndexedDB app data      | ❌         | Export feature (Phase 10) or same browser profile   |
| Local `.env` secrets    | ❌         | Copy securely; use password manager                 |

---

## Suggested Cursor rule (optional)

Add to **Cursor Settings → Rules** or commit `.cursor/rules/project.mdc`:

```
Before coding on Idea Intelligence, read docs/33-Agent-Handoff-Context.md.
Phases 1–7 are complete. Do not start Phase 8 without explicit approval.
Follow Clean Architecture. Never commit unless asked.
```
