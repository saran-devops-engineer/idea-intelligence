# Components

## Layout

| Component | Role |
|---|---|
| `BottomNav` | One-handed primary navigation |
| `FloatingRecordButton` | Persistent capture affordance on Home |
| `ServiceWorkerRegister` | Registers `/sw.js` |

## UI primitives

| Component | Role |
|---|---|
| `Button` | Large touch targets, variants |
| `Card` | Soft rounded surfaces |
| `Input` / `Textarea` | Form controls |
| `Badge` / `Progress` / `EmptyState` / `Spinner` | Feedback |

## Features

| Feature | Path | Responsibility |
|---|---|---|
| `HomeDashboard` | `/` | Recent, today, drafts, stats, CTA |
| `RecordingStudio` | `/record` | Mic animation, waveform, timer, pause/resume |
| `InterviewChat` | `/interview/[id]` | Adaptive Q&A + progress |
| `IdeaDetail` | `/ideas/[id]` | Structured doc, scores, related, edit |
| `SearchExperience` | `/search` | Query + filters |
| `SettingsPanel` | `/settings` | Theme, providers, offline, export/import |

## Accessibility

- Icon buttons include `aria-label`
- Large hit areas (≥44px)
- `sr-only` headings where visual brand carries the screen
- Reduced visual noise; status text for errors/loading
