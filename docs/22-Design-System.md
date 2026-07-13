# Design System

**Phase 2** — authoritative UI reference for Idea Intelligence.

## Tokens

Defined in `src/app/globals.css` (CSS variables) and `src/constants/design-tokens.ts` (TS mirror).

### Colors

| Token                                            | Usage                               |
| ------------------------------------------------ | ----------------------------------- |
| `--primary`                                      | CTAs, active nav, scores            |
| `--secondary`                                    | Chips, secondary buttons, skeletons |
| `--surface`                                      | Cards, inputs, dialogs              |
| `--background`                                   | Page canvas                         |
| `--border`                                       | Dividers, outlines                  |
| `--success` / `--warning` / `--error` / `--info` | Status, toasts, badges              |
| `--muted`                                        | Secondary text                      |

Light and dark themes swap via `.dark` on `<html>`.

### Typography

Use `<Typography variant="…">` from `components/ui/typography.tsx`:

`display` · `heading` · `title` · `subtitle` · `body` · `caption` · `label`

### Spacing

`xs` (4px) → `2xl` (48px) in `design-tokens.ts`. Layout uses Tailwind spacing utilities aligned to these.

### Radius

`sm` → `2xl` + `full`. Cards/dialogs use `rounded-3xl` (2xl).

### Shadows

`--shadow-sm` · `--shadow-md` · `--shadow-lg` — mirrored in `design-tokens.ts` as `shadows`.

### Motion

Framer Motion for FAB, sheets, drawers, toasts. Durations: 150ms / 250ms / 400ms. Respects `prefers-reduced-motion`.

## Component inventory

| Component                         | Path                           |
| --------------------------------- | ------------------------------ |
| Button                            | `ui/button.tsx`                |
| IconButton                        | `ui/icon-button.tsx`           |
| Fab                               | `ui/fab.tsx`                   |
| Card                              | `ui/card.tsx`                  |
| Section                           | `ui/section.tsx`               |
| Badge                             | `ui/badge.tsx`                 |
| Chip                              | `ui/chip.tsx`                  |
| Avatar                            | `ui/avatar.tsx`                |
| Divider                           | `ui/divider.tsx`               |
| Input / Textarea                  | `ui/input.tsx`                 |
| SearchBar                         | `ui/search-bar.tsx`            |
| Dialog / ConfirmationDialog       | `ui/dialog.tsx`                |
| Modal (alias)                     | `ui/modal.tsx`                 |
| BottomSheet                       | `ui/dialog.tsx`                |
| Drawer                            | `ui/drawer.tsx`                |
| Snackbar                          | `ui/snackbar.tsx`              |
| Toast                             | `providers/toast-provider.tsx` |
| Spinner / Loading / Empty / Error | `ui/feedback.tsx`              |
| Skeleton                          | `ui/skeleton.tsx`              |
| Progress                          | `ui/progress.tsx`              |
| Typography                        | `ui/typography.tsx`            |
| AppHeader                         | `layout/app-header.tsx`        |
| BottomNav                         | `layout/bottom-nav.tsx`        |
| TabNav                            | `layout/tab-nav.tsx`           |
| AppShell                          | `layout/app-shell.tsx`         |
| PageContainer                     | `layout/page-container.tsx`    |
| LoadingFallback                   | `system/loading-fallback.tsx`  |

## Accessibility

- Icon-only controls require `aria-label`
- Progress uses `role="progressbar"` + aria values
- Dialogs use native `<dialog>` or `role="dialog"` + `aria-modal`
- Toasts use `aria-live="polite"`
- Focus rings via `focus-visible:ring-[var(--ring)]`
- Bottom nav uses `aria-current="page"`

## Usage rules

1. Prefer design tokens over hardcoded colors.
2. Use `Card` + `Section` for page structure.
3. No business logic in `components/ui/*`.
4. Shell screens live in `features/shell/*` with mock data only.
