# 10 — Component Design

**Rule:** Small components. No business logic in UI. Features orchestrate; components present.

---

## 1. Component Layers

| Layer                        | Examples                                      | May call             |
| ---------------------------- | --------------------------------------------- | -------------------- |
| Primitives (`components/ui`) | Button, Card, Input, Badge, Progress          | none / utils         |
| Layout                       | BottomNav, AppShell, SafeArea                 | next/link            |
| Feature widgets              | IdeaListItem, ScoreGrid, Waveform             | presentational props |
| Feature screens              | HomeDashboard, RecordingStudio, InterviewChat | hooks/application    |

---

## 2. Design System Primitives

| Component        | Notes                                        |
| ---------------- | -------------------------------------------- |
| Button           | sizes include thumb-friendly `lg` / `record` |
| Card             | rounded-3xl, soft shadow                     |
| Input / Textarea | 12+ height, large text                       |
| Badge            | status/tags                                  |
| Progress         | interview progress                           |
| EmptyState       | title/description/action                     |
| Spinner          | loading                                      |
| Dialog/Confirm   | delete/import destructive                    |

Built with shadcn/ui patterns + CVA + Tailwind.

---

## 3. Feature Components

### Recording

- `RecordingStudio` — state machine UI
- `WaveformMeter` — levels only (props)
- `RecordingControls` — pause/resume/stop/cancel
- `PlaybackReview` — audio element + retry/use

### Interview

- `InterviewChat` — list + composer
- `TranscriptCard` — collapsible
- `InterviewProgress` — percent + label
- `MessageBubble` — role styling

### Ideas

- `IdeaListItem` — summary card
- `IdeaDetail` — sections
- `ScorePanel` — dimensions + explanations
- `RelatedIdeasList` — relationType chip
- `IdeaActionBar` — favorite/pin/archive/edit/delete

### Search

- `SearchExperience` — query + filters + results
- `FilterChips` — fav/pin/archive/category/tags

### Settings

- `SettingsPanel` — grouped sections
- `ProviderPicker`
- `BackupPanel` — export/import

### PWA

- `InstallPrompt`
- `OfflineBanner`
- `ServiceWorkerRegister`

---

## 4. State Ownership

| State                  | Owner                                    |
| ---------------------- | ---------------------------------------- |
| Recorder MediaRecorder | `useAudioRecorder` hook                  |
| Idea CRUD              | repository via hooks                     |
| Interview turn busy    | feature local UI state                   |
| Theme/providers        | App provider + settings repo             |
| Search query           | Search feature local + debounced effects |

---

## 5. Motion

Framer Motion limited to:

1. Record pulse
2. Waveform bars
3. Chat message enter
4. FAB press

Respect `prefers-reduced-motion`.

---

## 6. Accessibility Contract

- Icon-only controls: `aria-label`
- Dialogs: focus trap
- Live regions for recording/thinking
- Visible focus rings

---

## 7. Anti-patterns

- 500+ line page components (split)
- Fetching AI inside random child widgets
- Prop drilling beyond 2 levels without context/hooks
