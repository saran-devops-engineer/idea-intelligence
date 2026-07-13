# 07 — AI Architecture

**Role model:** Senior Product Manager + Software Architect  
**Rule:** Never merely summarize.

---

## 1. Responsibilities

Understand intent · detect gaps · interview · challenge assumptions · identify risks/competitors · estimate complexity/effort · recommend MVP/tech/implementation · generate action items · score with reasoning · relate to prior ideas.

---

## 2. Pipeline

```mermaid
flowchart LR
  Audio --> STT --> Transcript --> ContextBuilder --> InterviewLoop --> Generate --> Score --> Embed --> Relate --> Persist
```

Phase 6 implements **ContextBuilder → InterviewLoop** via the **AI Orchestrator** (`src/application/ai/`). See [29-AI-Orchestrator-Architecture.md](./29-AI-Orchestrator-Architecture.md).

---

## 2b. AI Orchestrator (Phase 6)

All LLM access flows through `AiOrchestratorService`:

- PromptManager · ContextBuilder · ConversationManager
- ProviderRegistry · RetryFallbackManager · ResponseValidator
- TokenCostTracker · SessionMemory

UI and features **must not** call providers directly.

## 3. Interview Controller

### Required slots before `done`

Problem · Audience · Context/when · Current alternatives · Differentiation · MVP

Deep mode also: risks, constraints, success definition, personal vs public scope.

### Turn JSON

```json
{
  "done": false,
  "question": "What is the simplest MVP?",
  "progress": 55,
  "rationale": "Solution exists but MVP scope is vague",
  "missingSlots": ["mvp"]
}
```

Depth: light ≤3 · standard 4–6 · deep ≤8.

---

## 4. Generation

- JSON-only contract aligned to IdeaDocument Zod schema
- Temperature ~0.3–0.5
- One repair pass on Zod failure
- Produce all scores + explanations
- Produce Confidence Score + AI Quality Score

---

## 5. Scoring Dimensions

| Score                | Meaning                |
| -------------------- | ---------------------- |
| Novelty              | Non-obviousness        |
| Technical Complexity | Build hardness         |
| Personal Value       | Value to owner         |
| Business Potential   | Monetization upside    |
| Impact               | Value if successful    |
| Time Required        | Calendar effort        |
| Market Potential     | Breadth of demand      |
| Feasibility          | Likelihood of shipping |

Overall / AI Quality Score synthesizes with explicit reasoning.

---

## 6. Relations Engine

Compare new idea to library:

| Type      | Signal                             |
| --------- | ---------------------------------- |
| similar   | high cosine / shared problem space |
| duplicate | near-identical title+problem       |
| merge     | complementary overlap              |
| follow-up | sequential dependency              |

---

## 7. Search Intelligence

1. Keyword (Fuse)
2. Semantic (embeddings)
3. AI search assist: expand/rephrase query when useful (“DevOps reminder” → ops+nudge+overlay concepts)

---

## 8. Providers

LLM: OpenAI, Claude, Gemini, Ollama, mock  
Speech: Browser, Whisper, mock, future local Whisper

Registry resolves by settings; missing creds → explicit error or Offline mock.

---

## 9. Offline Mock

First-class deterministic provider producing schema-valid documents + pseudo-embeddings so the full loop works without keys.
