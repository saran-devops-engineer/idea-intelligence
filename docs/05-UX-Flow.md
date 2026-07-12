# 05 — UX Flow

**North star:** Native-feeling mobile PWA — Apple Reminders simplicity, Linear polish, Notion clarity, ChatGPT conversation.

---

## 1. Principles

1. One job per screen
2. Thumb-zone primary actions
3. ≥44px targets
4. Safe-area aware bottom nav
5. Calm motion (2–4 intentional animations)
6. Recoverable errors
7. Accessibility first

---

## 2. Navigation IA

Bottom nav: **Home · Record · Search · Settings**

```mermaid
flowchart TB
  Home --> Record
  Home --> Search
  Home --> Settings
  Home --> IdeaDetail
  Record --> Review
  Review --> Transcribe
  Transcribe --> Interview
  Interview --> Generating
  Generating --> IdeaDetail
  Search --> IdeaDetail
```

---

## 3. Screen Flows (Summary)

| Screen       | Purpose                   | Primary action  |
| ------------ | ------------------------- | --------------- |
| Home         | Orient + resume + capture | Quick Record    |
| Record       | Capture audio             | Stop / Pause    |
| Review       | Confirm audio             | Use recording   |
| Transcribing | Wait state                | —               |
| Interview    | Fill understanding        | Answer          |
| Generating   | Trust/progress            | —               |
| Idea Detail  | Read/edit knowledge       | Edit / Favorite |
| Search       | Retrieve                  | Query           |
| Settings     | Control providers/backup  | Export          |

Detailed wireflow:

```mermaid
flowchart TD
  A[Home] --> B{Mic OK?}
  B -->|No| B1[Permission Help]
  B -->|Yes| C[Recording]
  C -->|Cancel| A
  C -->|Stop| D[Playback Review]
  D -->|Retry| C
  D -->|Confirm| E[STT]
  E -->|Empty| D
  E -->|OK| F[Interview Loop]
  F -->|Done| G[Generate]
  G --> H[Idea Detail]
```

---

## 4. Visual System

- Monochrome surfaces + blue accent
- Rounded cards, soft shadows
- Subtle glass only if needed
- Dark/light/system
- Avoid purple-AI cliché themes and noisy dashboards

---

## 5. Microcopy

Errors must say what happened + what to do next.

Examples:

- “Microphone blocked. Enable access in browser settings, then retry.”
- “That recording was empty. Try again a bit longer.”
- “AI unavailable. Retry or enable Offline Mode.”

---

## 6. Accessibility

- `aria-label` on icon buttons
- Polite live regions for recording/thinking
- Focus to new interview question
- `prefers-reduced-motion` respected

---

## 7. UX Acceptance

- [ ] Record in ≤2 taps
- [ ] One-handed usable
- [ ] Interview feels conversational
- [ ] Idea scannable in <30s
- [ ] Search results make sense without opening all items

See also: `06-User-Journey.md`
