# 25 — Voice Recording Architecture

Phase 4 — authoritative reference for the recording engine.

## Overview

The Voice Recording Engine is a **platform service** decoupled from UI. Future STT, AI, export, and sync consume saved audio via the Attachment Storage Layer without modifying capture code.

```mermaid
flowchart TB
  UI[RecordScreen] --> Hook[useRecordingSession]
  Hook --> RSS[RecordingSessionService]
  Hook --> Engine[MediaRecorderEngine]
  Engine --> AM[AudioManager]
  Engine --> PM[BrowserPermissionManager]
  Engine --> Timer[IntervalTimerService]
  Engine --> Wave[AnalyserWaveformGenerator]
  RSS --> ASS[AttachmentStorageService]
  ASS --> Audio[AudioStorage]
  Audio --> Repo[AttachmentRepository]
  Repo --> Dexie[(IndexedDB)]
```

## Layer responsibilities

| Layer          | Module                         | Role                               |
| -------------- | ------------------------------ | ---------------------------------- |
| Domain         | `domain/entities/recording.ts` | Session status, metadata types     |
| Domain         | `domain/ports/recording.ts`    | Engine, permission, playback ports |
| Infrastructure | `infrastructure/recording/*`   | MediaRecorder, state machine, mime |
| Application    | `application/storage/*`        | Attachment Storage Layer           |
| Application    | `recording-session-service.ts` | Draft idea + commit orchestration  |
| Features       | `features/recording/*`         | UI only — no capture logic         |

## Attachment Storage Layer

```
application/storage/
├── attachment-storage-service.ts   # Facade
├── audio-storage.ts                # Voice recordings (Phase 4)
├── image-storage.ts                # Stub — future screenshots
└── document-storage.ts             # Stub — future PDFs
```

All future media (audio, images, documents, AI attachments) routes through `AttachmentStorageService`.

## Recording lifecycle

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> requesting_permission
  requesting_permission --> ready
  requesting_permission --> error
  ready --> recording
  recording --> paused
  paused --> recording
  recording --> stopped
  paused --> stopped
  stopped --> playback
  stopped --> saving
  saving --> saved
  recording --> cancelled
  paused --> cancelled
  cancelled --> ready
  stopped --> ready: retry
  saved --> [*]
```

## Audio format

Mime negotiation in `mime-support.ts`:

1. `audio/webm;codecs=opus` (preferred)
2. `audio/webm`
3. `audio/mp4`
4. `audio/ogg`

Abstracted behind `selectAudioMimeType()` — swap without business logic changes.

## Browser compatibility

| Browser         | Support                                                           |
| --------------- | ----------------------------------------------------------------- |
| Chrome / Edge   | Full MediaRecorder + WebM                                         |
| Android Chrome  | Full                                                              |
| Safari (latest) | MediaRecorder with mp4/aac fallback                               |
| iOS Safari      | Supported where MediaRecorder exists; permission via getUserMedia |
| Unsupported     | `isRecordingSupported()` → friendly fallback panel                |

## Metadata (audio attachments)

| Field         | Storage                                         |
| ------------- | ----------------------------------------------- |
| Recording ID  | `attachmentMeta.id`                             |
| Idea ID       | `attachmentMeta.ideaId` (nullable until commit) |
| File name     | `fileName`                                      |
| Duration      | `durationMs`                                    |
| Format        | `mimeType`                                      |
| Size          | `byteLength`                                    |
| Status        | `recordingStatus`                               |
| Sample rate   | `sampleRate`                                    |
| Language      | `language` (future STT)                         |
| Source device | `sourceDevice` (optional)                       |

## Offline

Recording uses `getUserMedia` + `MediaRecorder` locally. Blobs persist to IndexedDB via Dexie. No network required.

## Dev tools

- `window.__II_DEV__` — storage inspect/seed (Phase 3)
- Session recovery via `SessionStorageRecordingRepository`
- Abandoned session cleanup (24h default)

## Future extension points

| Phase      | Integration                                                |
| ---------- | ---------------------------------------------------------- |
| 5 STT      | Read blob from `AudioStorage.getBlob()` → `SpeechProvider` |
| 6 AI       | Unaffected — uses transcript                               |
| Export     | `exportPreferences.includeAttachments`                     |
| Cloud sync | `StorageUnitOfWork` + attachment meta/blob stores          |

## ADR-023

Attachment Storage Layer centralizes all binary media. Audio is first consumer; image/document stubs reserve the same path.

## Known limitations

1. iOS background recording may pause on tab hide (auto-pause on `visibilitychange`)
2. Waveform uses frequency data approximation, not true waveform
3. Session blob not persisted to sessionStorage (metadata only) — re-record on crash
4. No lock screen controls (PWA limitation)
