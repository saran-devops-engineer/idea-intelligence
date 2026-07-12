# Testing

## Unit (Vitest)

```bash
npm test
```

Covers:

- duration formatting / cosine similarity
- idea factory + export schema parsing
- keyword search finding “reminder” → “Task Overlay”

## E2E (Playwright)

```bash
npx playwright install
npm run test:e2e
```

Smoke checks Home brand CTA and Settings page.

## Manual checklist

- [ ] Install as PWA on Android Chrome / iOS Safari
- [ ] Grant mic permission and record ≥3s
- [ ] Complete interview (or enable Offline Mode)
- [ ] Idea detail shows scores + sections
- [ ] Edit a field and reload — change persists
- [ ] Search finds sample/related concepts
- [ ] Export JSON, clear site data, import JSON
- [ ] Dark / light / system theme
