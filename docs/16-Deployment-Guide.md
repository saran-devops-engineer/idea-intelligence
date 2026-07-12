# 16 — Deployment Guide

**Host:** Vercel  
**Package manager:** pnpm  
**Node:** Latest LTS supported by Vercel

---

## Local

```bash
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev
```

### Scripts

`pnpm lint` · `pnpm type-check` · `pnpm test` · `pnpm test:e2e` · `pnpm build` · `pnpm start`

---

## Environment

```bash
OPENAI_API_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=

NEXT_PUBLIC_APP_NAME=Idea Intelligence
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_APP_URL=http://localhost:3000

# optional model overrides
OPENAI_CHAT_MODEL=gpt-4o
OPENAI_TRANSCRIBE_MODEL=whisper-1
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

Never put secrets in `NEXT_PUBLIC_*`.

---

## Vercel

1. Import repo
2. Install: `pnpm install`
3. Build: `pnpm build`
4. Node LTS
5. Set env for Production + Preview

---

## PWA checks

- `/manifest.webmanifest` OK
- SW registered on HTTPS
- Android Install / iOS Add to Home Screen
- Offline shell + offline page

---

## Troubleshooting

| Issue                      | Fix                       |
| -------------------------- | ------------------------- |
| Mic denied                 | HTTPS + site permissions  |
| 401 from AI                | Env keys on Vercel        |
| Stale UI                   | Bump SW cache version     |
| Missing ideas on new phone | Export/import (local IDB) |
| Lockfile fights            | Use `pnpm-lock.yaml` only |

---

## Release gate

All of `pnpm lint|type-check|test|build` green on the release commit. Rollback via Vercel if needed.

```mermaid
flowchart LR
  Phone[PWA] --> Vercel --> Vendors[AI Vendors]
  Phone --> IDB[(IndexedDB)]
```
