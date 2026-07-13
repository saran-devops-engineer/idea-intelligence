# Speech-to-Text Architecture (Phase 5)

## Overview

Phase 5 introduces a reusable **Speech Processing Engine** that converts recorded audio into versioned, normalized transcripts. Application features depend on ports and application services — never on a specific STT vendor.

## Layering

| Layer          | Responsibility                                                               |
| -------------- | ---------------------------------------------------------------------------- |
| Domain         | `Transcript`, `TranscriptionJob`, `TranscriptVersion`, `SpeechProvider` port |
| Application    | `TranscriptionService`, `TranscriptionQueueService`, `transcript-normalizer` |
| Infrastructure | Provider adapters, Dexie repositories, `/api/transcribe`                     |
| Features       | Status badges, recording → enqueue hook                                      |

## Processing Pipeline

```mermaid
sequenceDiagram
  participant UI as Record UI
  participant RS as RecordingSessionService
  participant TS as TranscriptionService
  participant Q as TranscriptionQueue
  participant SP as SpeechProvider
  participant N as Normalizer
  participant DB as Dexie Repositories

  UI->>RS: commitRecording(blob)
  RS->>DB: save attachment + idea
  UI->>TS: enqueueAfterRecording
  TS->>Q: pending job
  TS->>DB: idea.status = transcribing
  TS->>SP: transcribe(audio)
  SP-->>TS: rawText, language, confidence
  TS->>N: normalize(rawText)
  TS->>DB: transcript + version history
  TS->>Q: completed
  TS->>DB: idea.status = recording (ready for Phase 6)
```

## Provider Abstraction

```mermaid
flowchart LR
  App[TranscriptionService]
  Registry[ProviderRegistry]
  Mock[MockSpeechProvider]
  Browser[BrowserSpeechProvider]
  API["/api/transcribe"]
  Whisper[OpenAIWhisperProvider]
  Stub[Gemini / Local stubs]

  App --> Registry
  Registry --> Mock
  Registry --> Browser
  App --> API
  API --> Whisper
  Registry --> Stub
```

- **Client-local:** `mock`, `browser`
- **Server-proxied:** `openai-whisper`, `gemini` (stub until implemented)
- API keys remain server-side via `EnvConfigService`

Switching providers is configuration-only (`AppSettings.speechProvider`).

## Transcript Model

| Field             | Purpose                                                   |
| ----------------- | --------------------------------------------------------- |
| `rawText`         | Provider output before normalization                      |
| `text`            | Normalized transcript for UI + downstream AI              |
| `editedText`      | Manual edits (structure only in Phase 5)                  |
| `confidenceScore` | 0–1 when available                                        |
| `status`          | draft / pending / processing / completed / failed / final |
| `versionNumber`   | Monotonic document version                                |
| `metadata`        | Future segments, timestamps, provider payloads            |

## Queue Strategy

| Status       | Meaning                                              |
| ------------ | ---------------------------------------------------- |
| `pending`    | Waiting for connectivity or worker                   |
| `processing` | Provider call in flight                              |
| `completed`  | Transcript persisted                                 |
| `failed`     | Exhausted retries                                    |
| `retry`      | Recoverable failure — user or connectivity can retry |
| `cancelled`  | Explicitly cancelled                                 |

Offline behavior: jobs stay `pending`; audio is never deleted. `useTranscriptionQueueProcessor` drains the queue when `navigator.onLine` returns.

## Repository Integration (Dexie v4)

- `transcripts` — extended fields + indexes on `attachmentId`, `status`
- `transcriptionQueue` — job lifecycle
- `transcriptVersions` — immutable edit / re-transcribe history

## Normalization Rules

- Remove configurable filler words (`um`, `uh`, `like`, …)
- Collapse whitespace and fix spacing around punctuation
- Capitalize sentence start; add terminal period when missing
- **Does not** rewrite meaning or paraphrase

## Security

- Audio blobs stay in IndexedDB until explicitly sent to `/api/transcribe`
- Server route validates size (25MB) and provider id
- Provider responses validated before persistence

## Future Extension Points (Phase 6+)

- **AI Orchestrator** between UI and LLM providers (recommended before Phase 6)
- Streaming / chunked transcription
- Local Whisper WASM worker
- Gemini Speech adapter
- Background sync worker for queue drain

## ADR

See [ADR-024 in Technical Decisions Log](./19-Technical-Decisions-Log.md#adr-024-speech-to-text-engine-phase-5).
