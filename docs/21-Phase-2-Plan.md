# Phase 2 — Plan & Phase 1 Review

**Date:** 2026-07-12

## Phase 1 review findings

| Finding                                   | Action                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ThemeProvider blocks on Dexie async load  | Decouple theme to `localStorage` in presentation; Dexie settings reserved for provider prefs (ADR-021) |
| No design tokens                          | Add CSS variables + `design-tokens.ts`                                                                 |
| Minimal component set                     | Build full reusable library per `10-Component-Design.md`                                               |
| Missing Library route                     | Add `/library` to nav and shell                                                                        |
| `Surface` ad-hoc vs `Card`                | Standardize on `Card` + `Section`                                                                      |
| No typography scale                       | Add `Typography` primitives                                                                            |
| Settings in nav but Phase 2 wants Library | Nav: Home · Library · Record · Search · Settings (Record elevated visually)                            |

## Phase 2 scope

**In:** Design system, app shell, polished placeholder screens, toast/theme UI, docs, component tests  
**Out:** Business logic, AI, recording, search, Dexie reads in screens

## ADR-021

Theme preference uses `localStorage` (`ii-theme`) for synchronous apply and zero flash. `AppSettings.theme` in Dexie remains for future unified settings sync.
