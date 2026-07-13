# 04 — Database Design

**Engine:** IndexedDB via Dexie v2  
**Access:** Repository ports → Dexie implementations (never expose Dexie to UI)  
**Validation:** Zod schemas at storage service boundary (ADR-006)

---

## Stores

| Store               | Purpose                                                    |
| ------------------- | ---------------------------------------------------------- |
| `ideas`             | Idea aggregate metadata                                    |
| `conversations`     | AI interview threads (`sessionId` indexed)                 |
| `transcripts`       | STT / manual text (`text` + `rawText`)                     |
| `analyses`          | Current structured knowledge document + scores + embedding |
| `knowledgeVersions` | Immutable knowledge document version snapshots (Phase 7)   |
| `tags`              | Tag taxonomy                                               |
| `categories`        | Category taxonomy                                          |
| `settings`          | App settings singleton (`id: "app"`)                       |
| `versions`          | Version history snapshots                                  |
| `attachmentMeta`    | Attachment metadata                                        |
| `attachmentBlobs`   | Binary blobs (audio, images)                               |

Database name: `idea-intelligence-v1`  
Current version: **6** (knowledge version history — Phase 7)

---

## Domain field mapping

Phase 3 uses a **normalized schema** (ADR-018). User-facing “Idea” fields map as follows:

| Concept           | Storage location                         |
| ----------------- | ---------------------------------------- |
| `transcript`      | `transcripts.text`                       |
| `rawTranscript`   | `transcripts.rawText`                    |
| `confidenceScore` | `analyses.document.confidenceScore`      |
| `aiScore`         | `analyses.document.completenessScore`    |
| `category`        | `ideas.categoryId` → `categories`        |
| `tags`            | `ideas.tagIds[]` → `tags` (many-to-many) |
| `favorite/pinned` | `ideas.isFavorite` / `ideas.isPinned`    |

Read models in `src/application/read-models/` join these for UI cards.

---

## Relationships

```mermaid
erDiagram
  IDEAS ||--o| CONVERSATIONS : has
  IDEAS ||--o| TRANSCRIPTS : has
  IDEAS ||--o| ANALYSES : has
  IDEAS ||--o{ KNOWLEDGE_VERSIONS : knowledge_history
  IDEAS ||--o{ VERSIONS : history
  IDEAS ||--o{ ATTACHMENT_META : has
  IDEAS }o--o{ TAGS : tagged
  IDEAS }o--o| CATEGORIES : categorized
  ATTACHMENT_META ||--o| ATTACHMENT_BLOBS : blob
```

---

## Indexing strategy

| Store             | Indexes (Dexie)                                               |
| ----------------- | ------------------------------------------------------------- |
| ideas             | status, categoryId, flags, updatedAt, createdAt, lastViewedAt |
| conversations     | sessionId, ideaId, updatedAt                                  |
| transcripts       | ideaId, updatedAt                                             |
| analyses          | ideaId, createdAt                                             |
| tags              | name                                                          |
| categories        | slug, name                                                    |
| versions          | ideaId, createdAt, versionNumber                              |
| knowledgeVersions | ideaId, analysisId, versionNumber, createdAt                  |

Boolean filters (favorites, pinned, archived) use collection `.filter()` at current scale; compound indexes can be added if corpus grows.

---

## Migrations

Dexie `version(n).upgrade()` handlers in `dexie.ts`. Registry: `src/infrastructure/db/migrations.ts`.

| Version | Changes                                                                                   |
| ------- | ----------------------------------------------------------------------------------------- |
| 1       | Initial 10-store normalized schema                                                        |
| 2       | `lastViewedAt`, `rawText`, `sessionId`, version metadata, settings i18n                   |
| 3       | Audio attachment metadata: `fileName`, `durationMs`, `recordingStatus`, nullable `ideaId` |
| 4–5     | Transcription queue, transcript versions, AI interaction logs                             |
| 6       | `knowledgeVersions` store; legacy analysis document migration                             |

**Policy:** additive fields preferred; upgrade handlers backfill defaults.

---

## Data flow (storage layer)

```mermaid
flowchart LR
  UI[Shell / Feature UI] --> Hooks[useShellData hooks]
  Hooks --> AppSvc[Application Services]
  AppSvc --> Zod[Zod validation]
  AppSvc --> Repos[Repository ports]
  Repos --> Dexie[Dexie / IndexedDB]
```

---

## Seed & dev tools

- Fixtures: `src/data/seed/fixtures.ts`
- Seeder: `src/data/seed/seed-database.ts`
- Dev console: `window.__II_DEV__` in development (`inspect`, `seed`, `reset`)

Seed runs automatically in **development** when DB is empty (shell hooks). Production never auto-seeds.

---

## Future-ready abstractions

| Future feature  | Preparation                                        |
| --------------- | -------------------------------------------------- |
| Cloud sync      | `StorageUnitOfWork` aggregate port                 |
| Auth            | Repository interfaces unchanged; add user scope    |
| Attachments     | `attachmentMeta` + `attachmentBlobs` stores        |
| Embeddings      | `analyses.embedding` field                         |
| Semantic search | Embedding + transcript text indexed separately     |
| Export/import   | Serialize all stores; settings `exportPreferences` |

---

## Export (later phases)

Versioned JSON bundle will serialize these stores. Import policy v1: replace-all after confirm.
