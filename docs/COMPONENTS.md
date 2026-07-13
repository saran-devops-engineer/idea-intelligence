# Components (Phase 2)

Authoritative component inventory for the design system and application shell. For ADK detail see [10-Component-Design.md](./10-Component-Design.md) and [22-Design-System.md](./22-Design-System.md).

## Layout

| Component       | Path                        | Role                                                  |
| --------------- | --------------------------- | ----------------------------------------------------- |
| `AppShell`      | `layout/app-shell.tsx`      | Root content column, safe areas, responsive max-width |
| `AppHeader`     | `layout/app-header.tsx`     | Sticky title bar + theme toggle                       |
| `BottomNav`     | `layout/bottom-nav.tsx`     | 5-item primary navigation (elevated Record)           |
| `TabNav`        | `layout/tab-nav.tsx`        | In-page segmented control                             |
| `PageContainer` | `layout/page-container.tsx` | Optional width-constrained wrapper                    |

## UI primitives

| Component                      | Path                            | Notes                                                     |
| ------------------------------ | ------------------------------- | --------------------------------------------------------- |
| `Button`                       | `ui/button.tsx`                 | Variants: default, secondary, ghost, outline, destructive |
| `IconButton`                   | `ui/icon-button.tsx`            | Requires `aria-label`                                     |
| `Fab`                          | `ui/fab.tsx`                    | Floating action button                                    |
| `Card`                         | `ui/card.tsx`                   | Surface container                                         |
| `Section`                      | `ui/section.tsx`                | Page section with optional action                         |
| `Badge` / `Chip`               | `ui/badge.tsx`, `ui/chip.tsx`   | Tags and filters                                          |
| `Avatar`                       | `ui/avatar.tsx`                 | Image or initials fallback                                |
| `Divider`                      | `ui/divider.tsx`                | Horizontal rule                                           |
| `Input` / `Textarea`           | `ui/input.tsx`                  | Form controls                                             |
| `SearchBar`                    | `ui/search-bar.tsx`             | Search input with icon                                    |
| `Dialog` / `Modal`             | `ui/dialog.tsx`, `ui/modal.tsx` | Native `<dialog>` modal                                   |
| `ConfirmationDialog`           | `ui/dialog.tsx`                 | Destructive-safe confirm                                  |
| `BottomSheet`                  | `ui/dialog.tsx`                 | Mobile sheet                                              |
| `Drawer`                       | `ui/drawer.tsx`                 | Side panel                                                |
| `Snackbar`                     | `ui/snackbar.tsx`               | Bottom persistent feedback                                |
| `Toast`                        | `providers/toast-provider.tsx`  | Global transient notifications                            |
| `Spinner` / `LoadingIndicator` | `ui/feedback.tsx`               | Loading states                                            |
| `EmptyState` / `ErrorState`    | `ui/feedback.tsx`               | Zero-data and error layouts                               |
| `Skeleton`                     | `ui/skeleton.tsx`               | Placeholder shimmer                                       |
| `Progress`                     | `ui/progress.tsx`               | `role="progressbar"`                                      |
| `Typography`                   | `ui/typography.tsx`             | Semantic text scale                                       |

Import barrel: `@/components/ui`.

## System

| Component         | Path                          | Role               |
| ----------------- | ----------------------------- | ------------------ |
| `ErrorBoundary`   | `system/error-boundary.tsx`   | Client error catch |
| `LoadingFallback` | `system/loading-fallback.tsx` | Route loading UI   |

## Shell screens (Phase 2 only)

| Screen          | Path                                | Route       |
| --------------- | ----------------------------------- | ----------- |
| `HomeShell`     | `features/shell/home-shell.tsx`     | `/`         |
| `RecordShell`   | `features/shell/record-shell.tsx`   | `/record`   |
| `SearchShell`   | `features/shell/search-shell.tsx`   | `/search`   |
| `LibraryShell`  | `features/shell/library-shell.tsx`  | `/library`  |
| `SettingsShell` | `features/shell/settings-shell.tsx` | `/settings` |

Mock data: `features/shell/mock-data.ts` — no storage.

## Accessibility checklist

- Icon-only controls include `aria-label`
- Minimum touch targets ≥ 44px (`h-11`, `min-h-12` nav items)
- Focus rings via `focus-visible:ring-[var(--ring)]`
- Dialogs: native `<dialog>` or `role="dialog"` + `aria-modal`
- Toasts/snackbars: `aria-live="polite"`
- Bottom nav: `aria-current="page"`
- `prefers-reduced-motion` disables animations globally

## Rules

1. No business logic in `components/ui/*`
2. No Dexie or API imports in UI primitives
3. Prefer design tokens over hardcoded colors
4. Shell screens are replaced feature-by-feature from Phase 3 onward
