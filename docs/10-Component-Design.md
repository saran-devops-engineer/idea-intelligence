# 10 — Component Design

**Updated:** Phase 2 complete

See also: [`22-Design-System.md`](./22-Design-System.md) for tokens and full inventory.

## Layers

| Layer          | Location                 | Rules                       |
| -------------- | ------------------------ | --------------------------- |
| Primitives     | `src/components/ui/`     | Presentational only         |
| Layout         | `src/components/layout/` | Shell, nav, headers         |
| Shell features | `src/features/shell/`    | Mock UI layouts, no storage |
| Providers      | `src/providers/`         | Theme, toast                |

## Shell screens (Phase 2)

| Screen   | Component       | Route       |
| -------- | --------------- | ----------- |
| Home     | `HomeShell`     | `/`         |
| Record   | `RecordShell`   | `/record`   |
| Search   | `SearchShell`   | `/search`   |
| Library  | `LibraryShell`  | `/library`  |
| Settings | `SettingsShell` | `/settings` |

## Navigation

5-item bottom nav with elevated Record center button. FAB on Home for quick record.

## Theme

`ThemeProvider` uses `localStorage` (`ii-theme`) — see ADR-021.
