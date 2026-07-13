# Phase 5 Completion — Speech-to-Text Engine

## Delivered

### Domain & Storage

- Extended `Transcript` entity (confidence, status, versioning, metadata)
- `TranscriptionJob` queue model + `TranscriptVersion` history
- Dexie **v4** migration with `transcriptionQueue` and `transcriptVersions` stores
- Zod schemas for transcript, job, and version entities

### Speech Infrastructure

- `SpeechProvider` port with `TranscribeResult`
- `MockSpeechProvider`, `OpenAIWhisperProvider`, `BrowserSpeechProvider`, stubs for Gemini/local
- `POST /api/transcribe` — server-side transcription with key protection
- Error mapping for rate limits, timeouts, corrupt audio, empty transcripts

### Application Services

- `TranscriptionQueueService` — pending / processing / completed / failed / retry
- `TranscriptionService` — full pipeline orchestration
- `normalizeTranscript` — filler removal without meaning change
- Offline queue + connectivity drain hook

### UI Integration

- `TranscriptionStatusBadge` on Home, Library, Record screens
- Auto-enqueue after "Use recording"
- Retry affordance when job is recoverable

### Tests

- Normalizer, error mapper, queue state transitions
- Provider registry, transcription service integration (mock provider)
- Existing schema/seed tests updated for extended transcript shape

### Documentation

- [27-Speech-Architecture.md](./27-Speech-Architecture.md)
- [ADR-024](./19-Technical-Decisions-Log.md#adr-024-speech-to-text-engine-phase-5)

## Intentionally Not Built (Phase 5 scope boundary)

- AI Interview / Orchestrator implementation (recommended design documented for Phase 6)
- Idea generation, scoring, semantic search, embeddings, cloud sync
- Transcript editing UI (version schema only)

## Quality Gates

Run before merge:

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

## Suggested Commit Message

```
Build Phase 5 speech-to-text engine and transcription pipeline.

Add provider abstraction, transcription queue, transcript normalization, API transcribe route, repository integration, and status UI for converting recordings to versioned transcripts.
```

## Risks Before Phase 6

| Risk                      | Mitigation                                                |
| ------------------------- | --------------------------------------------------------- |
| LLM calls scattered in UI | Introduce AI Orchestrator as first Phase 6 task           |
| Browser STT quality       | Default to `mock` in dev; production uses Whisper via API |
| Large recordings (>25MB)  | Chunked transcription deferred; document limit            |
| Whisper API cost          | Settings provider switch + mock for offline dev           |

## Stop Condition

Phase 5 is complete. **Do not begin Phase 6** until explicit approval.
