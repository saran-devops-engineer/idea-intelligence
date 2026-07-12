# 18 — Development Roadmap

Each phase ends with verify → test → lint → build → refactor → commit-ready.

```bash
pnpm lint && pnpm type-check && pnpm test && pnpm build
```

---

## Phases (Master Prompt)

| Phase | Name                       | Outcomes                                       |
| ----- | -------------------------- | ---------------------------------------------- |
| 1     | Project Foundation         | pnpm, Next, TS strict, folders, env, tooling   |
| 2     | Design System              | tokens, shadcn primitives, theme, motion rules |
| 3     | Home Screen                | recent/today/drafts/stats/FAB/nav              |
| 4     | Voice Recording            | full controls + permission + playback          |
| 5     | Speech-to-Text             | providers + `/api/transcribe` + errors         |
| 6     | AI Interview               | chat loop, depth, persistence                  |
| 7     | Structured Idea Generation | schema doc, scores, detail edit, flags         |
| 8     | Search                     | keyword + semantic + AI assist + filters       |
| 9     | Related Ideas              | similar/duplicate/merge/follow-up              |
| 10    | Export / Import            | versioned JSON                                 |
| 11    | PWA                        | manifest/SW/offline/install/splash             |
| 12    | Performance Optimization   | budgets, splitting, metering                   |
| 13    | Final Polish               | a11y, copy, Vercel verify, docs freeze         |

---

## Milestones

- **M0** Docs ADK complete (this kit)
- **M1** Capture loop
- **M2** Understanding loop
- **M3** Retrieval + relations + portability
- **M4** Production PWA on Vercel

---

## Post-v1

Real Claude/Gemini/Ollama adapters · local Whisper · encrypted sync · weekly review ritual · on-device embeddings

## Before each phase

Explain approach · identify risks · implement · verify · test · refactor · then next.
