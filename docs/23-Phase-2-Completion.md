# 23 — Phase 2 Completion Report

**Status:** Complete — await approval before Phase 3.

## Summary

Phase 2 delivers the visual and structural foundation: design tokens, reusable UI components, application shell, and polished placeholder screens. No business logic, AI, recording, search indexing, or storage wiring.

## Phase 1 review fixes (pre-Phase 2)

| Issue                                                       | Resolution                                           |
| ----------------------------------------------------------- | ---------------------------------------------------- |
| Theme read via `useEffect` + `setState` (lint + flash risk) | `useSyncExternalStore` + `localStorage` (ADR-021)    |
| Nav missing Library route                                   | 5-item bottom nav with elevated Record               |
| Tokens scattered                                            | `globals.css` + `design-tokens.ts` mirror            |
| Hardcoded colors in error/loading                           | `ErrorState` / `LoadingIndicator` from design system |

## Design system overview

- **Colors:** primary, secondary, surface, background, border, success, warning, error, info — light/dark via `.dark` on `<html>`
- **Typography:** display → label via `<Typography variant="…">`
- **Spacing:** xs → 2xl tokens
- **Radius:** sm → 2xl + full
- **Shadows:** sm / md / lg elevation
- **Motion:** 150ms / 250ms / 400ms; Framer Motion for sheets, drawers, toasts; `prefers-reduced-motion` respected
- **Icons:** Lucide React (consistent stroke, tree-shakeable)

Authoritative reference: [22-Design-System.md](./22-Design-System.md)

## Component inventory

### UI primitives (`src/components/ui/`)

| Component                                            | File              |
| ---------------------------------------------------- | ----------------- |
| Button                                               | `button.tsx`      |
| IconButton                                           | `icon-button.tsx` |
| Fab                                                  | `fab.tsx`         |
| Card                                                 | `card.tsx`        |
| Section                                              | `section.tsx`     |
| Badge                                                | `badge.tsx`       |
| Chip                                                 | `chip.tsx`        |
| Avatar                                               | `avatar.tsx`      |
| Divider                                              | `divider.tsx`     |
| Input / Textarea                                     | `input.tsx`       |
| SearchBar                                            | `search-bar.tsx`  |
| Dialog                                               | `dialog.tsx`      |
| ConfirmationDialog                                   | `dialog.tsx`      |
| BottomSheet                                          | `dialog.tsx`      |
| Modal (alias)                                        | `modal.tsx`       |
| Drawer                                               | `drawer.tsx`      |
| Snackbar                                             | `snackbar.tsx`    |
| Spinner / LoadingIndicator / EmptyState / ErrorState | `feedback.tsx`    |
| Skeleton                                             | `skeleton.tsx`    |
| Progress                                             | `progress.tsx`    |
| Typography                                           | `typography.tsx`  |
| Barrel export                                        | `index.ts`        |

### Layout (`src/components/layout/`)

| Component     | File                 |
| ------------- | -------------------- |
| AppShell      | `app-shell.tsx`      |
| AppHeader     | `app-header.tsx`     |
| BottomNav     | `bottom-nav.tsx`     |
| TabNav        | `tab-nav.tsx`        |
| PageContainer | `page-container.tsx` |

### System (`src/components/system/`)

| Component       | File                   |
| --------------- | ---------------------- |
| ErrorBoundary   | `error-boundary.tsx`   |
| LoadingFallback | `loading-fallback.tsx` |

### Providers (`src/providers/`)

| Provider      | File                 |
| ------------- | -------------------- |
| ThemeProvider | `theme-provider.tsx` |
| ToastProvider | `toast-provider.tsx` |

## Screens created (UI only)

| Route       | Shell                | Mock data                                                         |
| ----------- | -------------------- | ----------------------------------------------------------------- |
| `/`         | `home-shell.tsx`     | Greeting, stats, recent, favorites, suggested actions, FAB        |
| `/record`   | `record-shell.tsx`   | Mic hero, timer placeholder                                       |
| `/search`   | `search-shell.tsx`   | SearchBar + chips filter mock list (client-only preview)          |
| `/library`  | `library-shell.tsx`  | TabNav (All / Pinned / Archived)                                  |
| `/settings` | `settings-shell.tsx` | Theme, about, component previews (toast, snackbar, sheet, dialog) |

## Folder updates

```
src/
├── components/
│   ├── ui/           # Design system primitives + index.ts
│   ├── layout/       # App shell, header, nav
│   └── system/       # Error + loading boundaries
├── features/
│   └── shell/        # Phase 2 placeholder screens + mock-data.ts
├── providers/        # theme-provider, toast-provider
└── constants/        # design-tokens.ts, navigation.ts
```

## Architecture decisions (Phase 2)

- **ADR-021** — Theme in `localStorage` (`ii-theme`) for synchronous apply; Dexie settings reserved for provider prefs
- Shell screens live in `features/shell/*` — replaced by real features in Phase 3+
- `components/ui/*` remain presentation-only; no Dexie or API imports

## Quality gates

Run locally before commit:

```bash
npx pnpm@9.15.9 lint
npx pnpm@9.15.9 type-check
npx pnpm@9.15.9 test
npx pnpm@9.15.9 build
```

Lint fixes applied: `useSyncExternalStore` theme, unused imports, avatar `img` eslint comment.

## Self-review improvements

- Responsive shell: `max-w-lg` → `md:max-w-2xl` → `lg:max-w-4xl`
- Error/loading routes use design system components
- `ConfirmationDialog` uses `Button` variants
- Library archived tab shows `EmptyState`
- Settings previews overlay components without business logic
- Component barrel export for DX
- Expanded unit tests (Chip, Section)

## Risks / recommendations before Phase 3

1. **Theme sync** — Reconcile `localStorage` theme with Dexie `settings` when settings UI ships (single source of truth strategy).
2. **Search shell mock filter** — Replace with repository-backed search in Phase 8; keep `SearchBar` API stable.
3. **Bottom nav on desktop** — Consider side rail at `lg:` breakpoint if desktop usage grows; current centered column is intentional for Phase 2.
4. **Component tests** — Expand coverage for Dialog/Drawer a11y in Phase 3 when features compose them heavily.

## Suggested commit message

```
Build Phase 2 design system and application shell.

Add design tokens, reusable UI components, theme/toast providers, responsive app shell with 5-item navigation, and polished placeholder screens for Home, Record, Search, Library, and Settings.
```

---

**STOP** — Do not begin Phase 3 until approved.
