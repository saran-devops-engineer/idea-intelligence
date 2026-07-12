# 04 — Database Design

**Engine:** IndexedDB via Dexie  
**Access:** Repository pattern only  
**Phase 1:** Normalized schema (ADR-018)

---

## Stores

| Store             | Purpose                                      |
| ----------------- | -------------------------------------------- |
| `ideas`           | Idea aggregate metadata                      |
| `conversations`   | AI interview threads                         |
| `transcripts`     | STT / manual text                            |
| `analyses`        | Structured AI documents + scores + embedding |
| `tags`            | Tag taxonomy                                 |
| `categories`      | Category taxonomy                            |
| `settings`        | App settings singleton                       |
| `versions`        | Version history snapshots                    |
| `attachmentMeta`  | Attachment metadata                          |
| `attachmentBlobs` | Binary blobs                                 |

Database name: `idea-intelligence-v1`

See domain entities under `src/domain/entities/*` and `src/infrastructure/db/dexie.ts`.

---

## Relationships

```mermaid
erDiagram
  IDEAS ||--o| CONVERSATIONS : has
  IDEAS ||--o| TRANSCRIPTS : has
  IDEAS ||--o| ANALYSES : has
  IDEAS ||--o{ VERSIONS : history
  IDEAS ||--o{ ATTACHMENTS : has
  IDEAS }o--o{ TAGS : tagged
  IDEAS }o--o| CATEGORIES : categorized
```

---

## Export (later phases)

Versioned JSON bundle will serialize these stores. Import policy v1: replace-all after confirm.

---

## Migrations

Dexie `version(n)` upgrades; additive fields preferred.
