# Architecture

## Overview

Idea Intelligence follows Clean Architecture with replaceable providers.

```
UI (App Router + Features)
        ↓
Application (use-cases / services)
        ↓
Domain (entities, schemas, repository ports, provider ports)
        ↓
Infrastructure (Dexie, OpenAI, mock providers, Fuse)
```

## Folder map

```
src/
  app/                     Next.js routes + API
  domain/
    entities/              Idea, Settings
    repositories/          ports
    providers/             LLM / Speech ports
    schemas/               Zod contracts
  application/services/    Interview, generate, search, factory
  infrastructure/
    db/                    Dexie database
    repositories/          Dexie implementations
    ai/                    OpenAI + mock + registry + prompts
  features/                Page-level compositions
  components/              Shared UI + layout
  hooks/                   Client data hooks
  providers/               React app context
  data/                    Sample ideas
  lib/                     Pure helpers
```

## Data flow

### Capture

`RecordingStudio` → MediaRecorder → `/api/transcribe` → Dexie idea (`interviewing`)

### Interview

`InterviewChat` → `/api/interview` → append Q/A locally → repeat until `done`

### Generate

`/api/generate` → structured `IdeaDocument` + embedding → related ideas → status `complete`

### Search

Client-side Fuse over IndexedDB (+ optional embedding similarity via `/api/embeddings`)

## Provider abstraction

`ProviderRegistry` resolves:

- LLM: `openai | anthropic | gemini | ollama | deepseek | mock`
- Speech: `openai-whisper | browser | mock`

Only OpenAI + mock are fully implemented. Other LLM IDs resolve to mock until real adapters are added — interfaces already exist.

## Storage contract

UI never talks to IndexedDB directly.

- `IdeaRepository`
- `SettingsRepository`
- `AudioRepository`

## Export format

```json
{
  "version": 1,
  "exportedAt": "ISO-8601",
  "ideas": [/* Idea[] */],
  "settings": {/* optional */}
}
```

## Security notes

- API keys stay server-side (`OPENAI_API_KEY`).
- Personal data stays in the browser.
- Service worker caches shell assets only; API routes are network-only.
