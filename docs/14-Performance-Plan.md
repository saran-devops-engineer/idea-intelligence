# 14 — Performance Plan

---

## Targets

| Metric                       | Target               |
| ---------------------------- | -------------------- |
| Warm Home feel               | < 1.5s               |
| LCP warm shell               | < 2.5s               |
| CLS                          | < 0.1                |
| Record tap feedback          | < 300ms              |
| Keyword search @500 ideas    | < 100ms              |
| Debounced semantic/AI search | 300ms input debounce |

---

## Strategies

- Route-level dynamic imports (Record, Interview, Idea editor)
- Keep Home JS lean
- Throttle waveform React updates if needed
- Don’t re-embed unchanged documents
- SW precache shell; don’t cache AI API responses
- AbortControllers + 429 backoff
- Minimal font families; `display: swap`

## Memoization policy

No default `useMemo`/`useCallback` spray — only for measured jank or API stability needs.

## Hotspots

Analyser metering · large import writes · embedding calls · generation parse

## Acceptance

No recorder jank on mid-range Android; typing in Search stays responsive.
