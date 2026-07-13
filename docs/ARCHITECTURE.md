# Architecture

## Overview (Phase 2)

Idea Intelligence follows Clean Architecture with replaceable providers. Phase 2 adds the **presentation layer**: design system, app shell, and placeholder screens. Domain and infrastructure from Phase 1 are unchanged.

```
UI (App Router + Shell Screens + Design System)
        ↓
Application (use-cases / services) — Phase 3+
        ↓
Domain (entities, schemas, repository ports, provider ports)
        ↓
Infrastructure (Dexie, OpenAI, mock providers)
```

## Folder map (current)

```
src/
  app/                     Next.js routes (/, record, search, library, settings)
  components/
    ui/                    Design system primitives
    layout/                AppShell, AppHeader, BottomNav, TabNav
    system/                ErrorBoundary, LoadingFallback
    pwa/                   Install prompt, SW register
  features/
    shell/                 Phase 2 placeholder screens + mock-data
  domain/                  Entities, ports (Phase 1)
  infrastructure/          Dexie, DI, config (Phase 1)
  providers/               ThemeProvider, ToastProvider
  constants/               design-tokens, navigation
  lib/                     Pure helpers (cn, etc.)
```

## Data flow (future phases)

Capture, interview, generate, and search flows are documented for Phase 3+. UI shells in Phase 2 use static mock data only.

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
