# 12 — Coding Standards

See also historical notes; this document is authoritative.

---

## Absolute Rules

- No `any`
- No ignored TS/ESLint failures
- No secrets in client
- No TODOs/placeholders in shipped paths
- No duplicated business logic
- No IndexedDB in UI
- No large god-components
- No business rules mixed into presentational UI

---

## TypeScript

Strict mode. Prefer `unknown` + refine. Shared Zod at boundaries.

## Architecture

Presentation → Application → Domain ← Infrastructure

## Naming

`PascalCase` components · `useThing` hooks · `*-service.ts` · `*-repository.ts`

## React/Next

Server Components default; `"use client"` minimal; dynamic import heavy screens; avoid hydration pitfalls.

## Forms

RHF + Zod for multi-field editors.

## Errors

Central error taxonomy mapped to user copy.

## Quality Gate (every phase)

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

## Review Checklist

Layering · provider abstraction · Zod · mobile UX · tests · docs if contracts changed.
