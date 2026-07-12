# 15 — Testing Strategy

---

## Pyramid

Unit (Vitest) → API/integration → E2E (Playwright mobile) → Manual AI rubric

---

## Unit

Utils, schemas, factory, interview parsing, search fixtures (“DevOps reminder” conceptual hits), related-idea classification, export/import parsing, error mapping.

## Integration

Mock providers in route handlers; invalid payloads → 400; mock generate → Zod-valid document.

## E2E

Smoke: Home/Settings/Search.  
Critical with Offline Mode: import sample → open idea → favorite persists → export.

Mic hardware not required in CI — stub MediaRecorder/`getUserMedia` or transcript bypass for tests only.

## AI Quality Rubric

> Would Future Me understand this without the audio?

Prompt changes need fixture runs + Zod pass.

## Phase Gate

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

Do not continue phases if any fail.

## A11y

Keyboard paths + labels; optional axe on core pages.
