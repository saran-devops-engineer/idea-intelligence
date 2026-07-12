# 11 — API Contracts

**Base:** Next.js Route Handlers under `src/app/api/*`  
**Runtime:** `nodejs` (audio + provider SDKs)  
**Auth (v1):** None (personal deploy); protect by not sharing URL + future optional token

All inputs validated with Zod. No secrets returned.

---

## 1. `POST /api/transcribe`

**Content-Type:** `multipart/form-data`

| Field    | Type                         | Required                     |
| -------- | ---------------------------- | ---------------------------- |
| audio    | File/Blob                    | yes                          |
| provider | `"openai-whisper" \| "mock"` | no (default settings/server) |
| language | string                       | no                           |

**200**

```json
{ "text": "string" }
```

**4xx/5xx**

```json
{ "error": "string", "code": "empty_transcript|invalid_api_key|rate_limit|timeout|network|unknown" }
```

---

## 2. `POST /api/interview`

**Content-Type:** `application/json`

```json
{
  "transcript": "string",
  "interview": [
    {
      "id": "string",
      "role": "assistant|user|system",
      "content": "string",
      "createdAt": "ISO-8601"
    }
  ],
  "depth": "light|standard|deep",
  "provider": "openai|anthropic|gemini|ollama|mock"
}
```

**200**

```json
{
  "done": false,
  "question": "What problem does this solve?",
  "progress": 40,
  "rationale": "Problem still vague",
  "missingSlots": ["problem", "audience"]
}
```

---

## 3. `POST /api/generate`

```json
{
  "transcript": "string",
  "interview": [/* same as interview */],
  "provider": "openai|anthropic|gemini|ollama|mock",
  "includeEmbedding": true
}
```

**200**

```json
{
  "document": {/* IdeaDocument */},
  "embedding": [0.1, 0.2]
}
```

Document must pass IdeaDocument Zod schema.

---

## 4. `POST /api/embeddings`

```json
{
  "texts": ["string"],
  "provider": "openai|mock|..."
}
```

**200**

```json
{ "embeddings": [[0.1, 0.2]] }
```

---

## 5. `POST /api/search-assist` (AI search)

```json
{ "query": "DevOps reminder", "provider": "openai|mock|..." }
```

**200**

```json
{
  "queries": ["ops reminder overlay", "deployment checklist nudge"],
  "keywords": ["devops", "reminder", "alert", "checklist"]
}
```

---

## 6. Error Code Enum

`permission` is client-only.  
API codes: `invalid_request | invalid_api_key | rate_limit | timeout | network | provider_unsupported | validation | unknown`

---

## 7. Limits (v1 defaults)

| Limit                | Value       |
| -------------------- | ----------- |
| Audio max            | 25 MB       |
| Transcript max chars | 20_000      |
| Interview messages   | 40          |
| Message content      | 4_000 chars |
| Search-assist query  | 200 chars   |

---

## 8. Versioning

Contracts are additive. Breaking changes bump route (`/api/v2/...`) or document in ADR.

Client application services own mapping between API DTO ↔ domain entities.
