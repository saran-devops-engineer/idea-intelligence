# 01 — Product Requirements Document (PRD)

**Product:** Idea Intelligence  
**Type:** Personal Progressive Web App (PWA)  
**Positioning:** AI Thinking Companion (not a voice recorder)  
**Distribution:** Browser install only (not App Store / Play Store)  
**Deploy:** Vercel

---

## 1. Vision

Traditional voice notes preserve audio.  
They do **not** preserve understanding.

Idea Intelligence preserves understanding.

When revisiting an idea six months later, the user must immediately know:

- Why the idea existed
- The problem it solves
- The assumptions made
- The implementation approach
- Whether it is worth pursuing
- What to do next

Inspiration bar: Apple Reminders × Linear × Notion × ChatGPT Mobile.

---

## 2. Problem

People retain roughly ~20% of the thinking that accompanied a spontaneous recording.

After time passes, audio/transcript alone cannot recover:

- Intent
- Constraints
- Audience
- Tradeoffs
- Next actions
- Relative priority vs other ideas

---

## 3. Product Goals

| Goal      | Outcome                                             |
| --------- | --------------------------------------------------- |
| Capture   | Instant voice capture, one-handed                   |
| Organize  | Automatic structure, tags, categories               |
| Expand    | Incomplete ideas become complete knowledge          |
| Interview | Intelligent follow-ups until context is enough      |
| Evaluate  | Scored dimensions with reasoning                    |
| Connect   | Related / duplicate / merge / follow-up suggestions |
| Retrieve  | Natural language + semantic search                  |
| Execute   | Action items, MVP, implementation steps             |

---

## 4. Non-Goals (v1)

- Multi-user collaboration / auth
- App store distribution
- Real-time multi-device sync (export/import only; sync-ready later)
- Monetization
- Social feeds

---

## 5. Target User

Single personal builder/founder/creator capturing ideas while walking, working, cooking, or mid-context-switch.

---

## 6. Core Journey (Product)

```
Home → Record → Voice Recording → Speech-to-Text
  → AI understands transcript → AI interviews
  → Missing info gathered → Structured idea generated
  → Saved → Search anytime
```

---

## 7. Feature Requirements (Product)

### Capture & Recording

Record, Pause, Resume, Cancel, Stop, Playback, Delete, Retry  
Handle permission denied, interruption, empty recording, browser quirks.

### AI Companion

Never mere summarization. Must:

- understand intent
- detect gaps
- interview
- challenge assumptions
- identify risks/competitors
- estimate complexity/effort
- recommend MVP, stack, implementation steps
- generate action items

### Structured Idea Document

Title, One-line Summary, Problem Statement, Current Solutions, Why Current Solutions Fail, Target Audience, Opportunity, Proposed Solution, Benefits, Unique Value Proposition, MVP, Future Roadmap, Technical Architecture, Challenges, Risks, Dependencies, Business Potential, Estimated Build Time, Estimated Complexity, Tags, Keywords, Related Ideas, Action Items, Next Step, Confidence Score, AI Quality Score.

### Scoring (with reasoning)

Novelty, Technical Complexity, Personal Value, Business Potential, Impact, Time Required, Market Potential, Feasibility.

### Library UX

Favorites, Pinned, Archived, Categories, Tags, Related ideas (similar/duplicate/merge/follow-up).

### Search

Keyword, semantic, AI-assisted query understanding, filters.

### Storage & Portability

Offline-first IndexedDB (Dexie), repository pattern, JSON export/import, future sync-ready.

### PWA

Manifest, SW, offline page, install prompt, icons, splash, background-sync ready.

---

## 8. Design Philosophy

Mobile-first, offline-first, thumb-zone UI, large targets, safe areas, calm motion, monochrome + blue accent, accessibility-first.

---

## 9. Success Criteria

1. Open app
2. Record idea
3. AI interviews
4. Structured knowledge document created
5. Editable
6. Natural search
7. Related ideas visible
8. Export/import
9. Install as PWA
10. Deploy to Vercel without manual code changes

Daily-driver quality required.

---

## 10. Document Control

| Version | Date       | Notes                       |
| ------- | ---------- | --------------------------- |
| 2.0     | 2026-07-12 | Master Prompt ADK alignment |
