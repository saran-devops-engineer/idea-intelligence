# Idea Intelligence

A mobile-first Progressive Web App that turns spontaneous voice recordings into structured, searchable, AI-enhanced idea documents.

Personal use. Install from the browser. Deploy on Vercel. Offline-first with IndexedDB.

## Why

Voice notes preserve audio. This app preserves **understanding** — problem, users, assumptions, MVP, risks, scores, and next steps — so your future self can act.

## Core flow

1. Tap **Quick Record**
2. Capture a voice note
3. Whisper (or mock) transcription
4. Adaptive AI interview until enough context exists
5. Generate a structured idea document
6. Save locally, search forever

## Tech stack

- Next.js App Router + TypeScript
- Tailwind CSS + Framer Motion
- Dexie (IndexedDB) repository layer
- OpenAI SDK-compatible providers (Whisper + chat + embeddings)
- Fuse.js keyword search + embedding similarity
- Vitest + Playwright
- PWA (manifest + service worker)

## Quick start

```bash
cd idea-intelligence
cp .env.example .env.local
# add OPENAI_API_KEY=...
npm install
npm run dev
```

Open `http://localhost:3000` on your phone (same network) or desktop.

Without an API key, enable **Offline Mode** in Settings to use the mock AI provider end-to-end.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke tests |

## Project docs

- [Architecture](./docs/ARCHITECTURE.md)
- [Components](./docs/COMPONENTS.md)
- [Deployment](./docs/DEPLOYMENT.md)
- [Sample prompts](./docs/SAMPLE_PROMPTS.md)
- [Testing](./docs/TESTING.md)

## Assumptions

1. Personal single-user app — no auth/multi-tenant.
2. OpenAI is the default cloud provider; others are interface-ready (currently fall back to mock until adapters are wired).
3. All idea data lives in IndexedDB on-device; export/import is plain JSON.
4. Semantic search uses stored embeddings when available; otherwise Fuse.js keyword/concept matching.
5. PWA install is via browser “Add to Home Screen”, not app stores.

## License

Private / personal use.
