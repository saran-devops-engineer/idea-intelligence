# 02 — Software Requirements Specification (SRS)

**Companion:** `01-Product-Requirements.md`

---

## 1. Scope

Functional and non-functional requirements for Idea Intelligence PWA.

---

## 2. System Context

```mermaid
flowchart LR
  U[User Phone] --> PWA[Idea Intelligence]
  PWA --> IDB[(IndexedDB/Dexie)]
  PWA --> API[Next.js API Routes]
  API --> LLM[LLM Providers]
  API --> STT[Speech Providers]
```

---

## 3. Functional Requirements

### Home / Navigation

| ID         | Requirement                                            |
| ---------- | ------------------------------------------------------ |
| FR-NAV-01  | Bottom navigation: Home, Record, Search, Settings      |
| FR-HOME-01 | Recent ideas, today, continue draft, stats, FAB record |
| FR-HOME-02 | Pinned ideas surfaced above recent                     |

### Recording

| ID        | Requirement                                  |
| --------- | -------------------------------------------- |
| FR-REC-01 | Start / Pause / Resume / Cancel / Stop       |
| FR-REC-02 | Playback before commit                       |
| FR-REC-03 | Delete + Retry                               |
| FR-REC-04 | Timer + waveform/levels + mic animation      |
| FR-REC-05 | Permission denied recovery UX                |
| FR-REC-06 | Interruption handling (pause/warn on return) |
| FR-REC-07 | Reject empty/too-short recordings            |

### Speech-to-Text

| ID        | Requirement                                               |
| --------- | --------------------------------------------------------- |
| FR-STT-01 | Provider interface (Browser, Whisper, mock, future local) |
| FR-STT-02 | `/api/transcribe` for cloud STT                           |
| FR-STT-03 | Empty transcript → retry path                             |
| FR-STT-04 | Typed error mapping (key/rate-limit/timeout/network)      |

### AI Interview

| ID        | Requirement                                          |
| --------- | ---------------------------------------------------- |
| FR-INT-01 | Analyze transcript for missing slots before finalize |
| FR-INT-02 | One question at a time; adaptive                     |
| FR-INT-03 | Text + voice answers                                 |
| FR-INT-04 | Progress indicator                                   |
| FR-INT-05 | Depth: light / standard / deep                       |
| FR-INT-06 | Persist interview transcript locally as draft        |

### Generation

| ID        | Requirement                                         |
| --------- | --------------------------------------------------- |
| FR-GEN-01 | Produce full structured idea schema (Zod-validated) |
| FR-GEN-02 | Scores + explanations for all dimensions            |
| FR-GEN-03 | Confidence Score + AI Quality Score                 |
| FR-GEN-04 | Action items + next step + MVP + architecture       |
| FR-GEN-05 | Persist embedding when available                    |

### Idea Detail

| ID         | Requirement                            |
| ---------- | -------------------------------------- |
| FR-IDEA-01 | Sectioned readable document            |
| FR-IDEA-02 | Edit + save                            |
| FR-IDEA-03 | Favorite / Pin / Archive / Delete      |
| FR-IDEA-04 | Related ideas panel with relation type |

### Related Ideas

| ID        | Requirement                |
| --------- | -------------------------- |
| FR-REL-01 | Similar ideas              |
| FR-REL-02 | Likely duplicates          |
| FR-REL-03 | Merge opportunities        |
| FR-REL-04 | Follow-up idea suggestions |

### Search

| ID        | Requirement                                                               |
| --------- | ------------------------------------------------------------------------- |
| FR-SEA-01 | Keyword search (Fuse.js)                                                  |
| FR-SEA-02 | Semantic search (embeddings)                                              |
| FR-SEA-03 | AI search assist (query expansion / intent)                               |
| FR-SEA-04 | Filters: tags, favorites, pinned, archived, categories, dates             |
| FR-SEA-05 | Conceptual match example: “DevOps reminder” finds related non-exact ideas |

### Settings / Data

| ID        | Requirement                                               |
| --------- | --------------------------------------------------------- |
| FR-SET-01 | Theme, LLM provider, speech provider, offline mode, depth |
| FR-SET-02 | JSON export / import                                      |
| FR-SET-03 | No secrets stored in client                               |

### PWA

| ID        | Requirement                                               |
| --------- | --------------------------------------------------------- |
| FR-PWA-01 | Manifest, SW, offline page, install prompt, icons, splash |
| FR-PWA-02 | Background sync ready outbox interface                    |

### Errors

Must handle: no permission, offline, rate limit, timeout, network failure, invalid API key, recording failed, empty transcript, AI failure — each with retry/recovery UX.

---

## 4. Non-Functional Requirements

| ID          | Requirement                                                           |
| ----------- | --------------------------------------------------------------------- |
| NFR-TS-01   | TypeScript strict; no `any`                                           |
| NFR-ARCH-01 | Clean Architecture; UI ≠ business logic                               |
| NFR-OFF-01  | Offline-first reads of local library                                  |
| NFR-SEC-01  | Zod validation; no client secrets; secure API routes                  |
| NFR-A11Y-01 | Keyboard, ARIA, screen reader basics, contrast                        |
| NFR-PERF-01 | Fast startup; lazy routes; mobile jank avoided on recorder            |
| NFR-QUAL-01 | Phase gate: `pnpm lint`, `pnpm type-check`, `pnpm test`, `pnpm build` |
| NFR-PKG-01  | pnpm; Node LTS supported by Vercel                                    |

---

## 5. Tech Stack (Constrained)

Next.js App Router, React, TypeScript strict, Tailwind, shadcn/ui, Framer Motion, RHF, Zod, Dexie, Vercel AI SDK, Fuse.js, next-pwa (or equivalent SW strategy), ESLint, Prettier, Vitest, Playwright, pnpm.

---

## 6. Acceptance Mapping

See Success Criteria in PRD §9 mapped to FR-* above.
