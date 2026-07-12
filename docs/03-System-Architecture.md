# 03 — System Architecture

**Style:** Clean Architecture + SOLID + provider ports  
**Runtime:** Next.js App Router PWA on Vercel + on-device IndexedDB

---

## 1. Layering

```
Presentation (app/features/components/hooks)
        ↓
Application (use-cases / services / DTO)
        ↓
Domain (entities / schemas / ports)
        ↑
Infrastructure (Dexie, AI/STT adapters, search, PWA)
```

Rules:

- UI never contains business rules for interview/scoring/search ranking
- UI never talks to Dexie directly
- Domain never imports Next/React/Dexie/OpenAI SDKs

---

## 2. Context Diagram

```mermaid
flowchart TB
  subgraph Client
    UI[Presentation]
    AppSvc[Application Services]
    RepoPorts[Repository Ports]
    Dexie[(Dexie IndexedDB)]
    UI --> AppSvc --> RepoPorts --> Dexie
  end

  subgraph Vercel
    API[API Routes]
    Registry[Provider Registry]
    API --> Registry
  end

  subgraph Vendors
    OpenAI
    Anthropic
    Gemini
    Ollama
  end

  AppSvc -->|HTTPS JSON/multipart| API
  Registry --> OpenAI
  Registry --> Anthropic
  Registry --> Gemini
  Registry --> Ollama
```

---

## 3. Major Subsystems

| Subsystem  | Responsibility                               |
| ---------- | -------------------------------------------- |
| Capture    | MediaRecorder lifecycle + audio persistence  |
| Speech     | `SpeechProvider` transcription               |
| Interview  | Gap analysis + turn loop + stopping criteria |
| Generation | Structured doc + scores via LLM              |
| Relations  | Similarity, duplicate, merge, follow-up      |
| Search     | Keyword + semantic + AI query assist         |
| Settings   | Theme/providers/offline/depth                |
| Export     | Versioned JSON bundle                        |
| PWA        | Manifest/SW/offline/install/outbox           |

---

## 4. Sequence — Happy Path

```mermaid
sequenceDiagram
  actor U as User
  participant P as Presentation
  participant A as Application
  participant R as Repositories
  participant S as API/Providers

  U->>P: Stop recording
  P->>A: commitRecording(blob)
  A->>R: save audio + idea(transcribing)
  A->>S: transcribe
  S-->>A: transcript
  A->>R: status=interviewing
  loop until done
    A->>S: interview turn
    S-->>P: question
    U->>P: answer
    P->>A: appendAnswer
  end
  A->>S: generate + embed
  S-->>A: document + vector
  A->>A: relatedIdeas()
  A->>R: status=complete
  P->>U: Idea Detail
```

---

## 5. Provider Abstraction

```typescript
interface LlmProvider {
  readonly id: "openai" | "anthropic" | "gemini" | "ollama" | "mock";
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  embed?(texts: string[]): Promise<number[][]>;
}

interface SpeechProvider {
  readonly id: "browser" | "openai-whisper" | "local-whisper" | "mock";
  transcribe(audio: Blob, options?: TranscribeOptions): Promise<string>;
}
```

Configuration selects providers; domain/application never hardcode vendors.

Prefer Vercel AI SDK where it simplifies streaming/adapters without breaking ports.

---

## 6. Deployment View

```mermaid
flowchart LR
  Phone[PWA] -->|HTTPS| Vercel
  Phone --> IDB[(IndexedDB)]
  Vercel --> Vendors[AI Vendors]
```

Secrets only in Vercel env. See `13-Security-Plan.md`, `16-Deployment-Guide.md`.

---

## 7. Evolution

- Local Whisper = new `SpeechProvider`
- Cloud sync = sync port + outbox; repositories remain facade
- New LLM = register adapter only
