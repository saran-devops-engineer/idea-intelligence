# 06 — User Journey

**Product:** Idea Intelligence  
**Companion:** `05-UX-Flow.md`

---

## 1. Journey Overview

Persona: **Alex**, an indie builder who gets ideas while walking and loses the “why” by next week.

Primary job-to-be-done:

> When an idea appears, help me capture and clarify it so Future Me can act without re-thinking from scratch.

---

## 2. Journey Map

```mermaid
journey
  title Capture to Clarity
  section Trigger
    Idea appears while walking: 5: Alex
    Opens PWA from home screen: 4: Alex
  section Capture
    Taps Record: 5: Alex
    Speaks freely for 45s: 4: Alex
    Reviews playback: 3: Alex
  section Understanding
    Reads first AI question: 4: Alex
    Answers 4 follow-ups: 3: Alex
  section Artifact
    Reviews structured idea: 5: Alex
    Pins + sets next step: 5: Alex
  section Later
    Searches "DevOps reminder": 5: Alex
    Opens related idea from months ago: 5: Alex
```

---

## 3. Stage-by-Stage Detail

### Stage A — Trigger

|         |                                      |
| ------- | ------------------------------------ |
| Context | Walking / cooking / between meetings |
| Emotion | Urgency + fear of forgetting         |
| Action  | Open installed PWA                   |
| System  | Instant Home; large Record CTA       |
| Failure | Slow load → abandoned capture        |

### Stage B — Capture

|         |                                      |
| ------- | ------------------------------------ |
| Action  | Record → pause if interrupted → stop |
| System  | Waveform, timer, permission handling |
| Emotion | Relief that capture is easy          |
| Failure | Mic denied / empty audio             |

**Success moment:** Playback confirms the thought exists.

### Stage C — Transcription

|         |                                    |
| ------- | ---------------------------------- |
| System  | STT via provider; status UI        |
| Emotion | Mild waiting tension               |
| Failure | Empty/poor transcript → edit/retry |

### Stage D — Interview (core differentiator)

|         |                                               |
| ------- | --------------------------------------------- |
| System  | Asks only missing high-leverage questions     |
| User    | Answers by text or voice                      |
| Emotion | Feels coached by a sharp PM, not interrogated |
| Failure | Too many questions → fatigue (depth setting)  |

**Success moment:** User says something they hadn’t articulated (assumption/risk/MVP).

### Stage E — Generation

|         |                                                          |
| ------- | -------------------------------------------------------- |
| System  | Structured document + scores + related ideas             |
| Emotion | “This is clearer than what I said”                       |
| Failure | Invalid/incomplete JSON → retry without losing interview |

### Stage F — Organize & Act

|         |                                               |
| ------- | --------------------------------------------- |
| User    | Edits title, favorites/pins, checks next step |
| System  | Persists offline                              |
| Emotion | Closure                                       |

### Stage G — Retrieval (weeks/months later)

|         |                                             |
| ------- | ------------------------------------------- |
| User    | Searches natural phrase (“DevOps reminder”) |
| System  | Semantic + keyword + filters                |
| Emotion | Trust — Future Me understands instantly     |

---

## 4. Alternate Journeys

### A1 — Offline / no API key

Enable Offline Mode → mock STT/LLM → full loop still works → disclosure that quality is limited.

### A2 — Continue draft

Home shows Continue Draft → resume interview mid-way → generate.

### A3 — Import on new phone

Settings → Import JSON → library restored → search works.

### A4 — Duplicate detection

New idea highly similar → UI suggests “Possible duplicate / merge opportunity”.

---

## 5. Emotional Design Targets

| Moment        | Desired feeling   |
| ------------- | ----------------- |
| Record CTA    | Confident         |
| Interview     | Respected / sharp |
| Generated doc | Impressed / clear |
| Search later  | Grateful          |

---

## 6. Journey Acceptance Checklist

- [ ] Cold start to recording < 5 seconds perceived
- [ ] Interview never feels like a long form
- [ ] Generated doc answers “why / what / next”
- [ ] Six-month retrieval works without original audio
