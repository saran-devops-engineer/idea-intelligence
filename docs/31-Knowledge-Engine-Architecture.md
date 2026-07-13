# Knowledge Engine Architecture (Phase 7)

## Product Philosophy

The Knowledge Engine does **not** summarize. It **reconstructs thinking** — preserving why an idea exists, context, assumptions, reasoning, next actions, unknowns, risks, and opportunities.

A generated document must remain understandable months or years later without the original recording.

## Pipeline

```mermaid
sequenceDiagram
  participant UI as Knowledge UI
  participant KS as KnowledgeService
  participant KC as KnowledgeCompiler
  participant CB as ContextBuilder
  participant AO as AiOrchestrator
  participant API as POST /api/generate
  participant DB as Dexie (analyses + knowledgeVersions)

  UI->>KS: generate(ideaId)
  KS->>KC: compile()
  KC->>DB: load idea, transcript, conversation
  KC->>KC: assert interview complete
  KC->>CB: buildGenerationMessages()
  alt mock / offline
    KC->>AO: task=generation
    AO-->>KC: KnowledgeDocument (Zod validated)
  else server provider
    KC->>API: generateViaApi()
    API->>AO: task=generation
    API-->>KC: KnowledgeDocument
  end
  KC->>AO: task=quality_review
  AO-->>KC: improvedDocument
  KC->>DB: upsert AIAnalysis
  KC->>DB: append KnowledgeVersion
  KC->>DB: sync idea (title, summary, status=complete)
  KC-->>UI: document + versionNumber
```

## Component Responsibilities

| Component                                        | Role                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `KnowledgeCompiler`                              | Orchestrates generation, quality review, validation, versioning, idea sync                |
| `KnowledgeService`                               | Application facade for UI — generate, save edits, list versions                           |
| `ContextBuilder`                                 | Assembles transcript + interview + taxonomy into generation/review prompts                |
| `PromptManager`                                  | Versioned generation and quality-review system prompts                                    |
| `AiOrchestratorService`                          | Provider routing, Zod validation, retry, telemetry (`task: generation`, `quality_review`) |
| `MockLlmProvider` / `buildMockKnowledgeDocument` | Deterministic offline documents                                                           |
| `POST /api/generate`                             | Server proxy for non-mock LLM providers                                                   |
| `KnowledgeVersionRepository`                     | Immutable snapshots for history, diff, rollback (UI comparison deferred)                  |

## Structured Knowledge Schema

`KnowledgeDocument` (Zod: `knowledgeDocumentSchema`) sections:

| Section     | Fields                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Identity    | title, oneLineSummary, category, tags                                                          |
| Problem     | problemStatement, whyItMatters, currentSolutions, limitationsOfExistingSolutions               |
| Users       | targetAudience, userPersonas, primaryBeneficiaries                                             |
| Solution    | proposedSolution, uniqueValueProposition, coreWorkflow, benefits                               |
| Technical   | suggestedArchitecture, technicalChallenges, dependencies, risks, scalabilityConsiderations     |
| Product     | mvpScope, futureRoadmap, competitiveAdvantages, successMetrics                                 |
| Execution   | nextActions, milestones, estimatedEffort, priority                                             |
| AI Analysis | confidenceScore, completenessScore, missingInformation, followUpRecommendations, openQuestions |
| Metadata    | sourceRecordingId, conversationId, versionNumber, promptVersion                                |

Unknown values use: `"Unknown — not discussed in interview."`

## Validation Strategy

1. **Generation output** — `knowledgeDocumentSchema` via orchestrator `ResponseValidator`
2. **Malformed JSON** — automatic repair pass (existing orchestrator behavior)
3. **Quality review** — second pass with `qualityReviewSchema`; falls back to pre-review document on failure
4. **Manual edits** — re-validated through `knowledgeDocumentSchema` before save
5. **Retry** — orchestrator retry/fallback; compiler does not loop generation unless orchestrator exhausts retries

## Version Strategy

- Each AI generation or manual edit appends a `KnowledgeVersion` row (Dexie v6: `knowledgeVersions`)
- `AIAnalysis.document` always holds the **current** canonical document
- `VersionHistory` (idea-level) still snapshots idea metadata on each knowledge change
- `changeType`: `ai_generate` | `manual_edit` | `section_regenerate` | `quality_review` | `restore`
- Comparison UI and rollback UI deferred; data model is diff-ready (full document per version)

## Extension Points (Future Phases)

| Feature               | Hook                                                   |
| --------------------- | ------------------------------------------------------ |
| Semantic search       | `AIAnalysis.embedding` (nullable, reserved)            |
| Section regeneration  | `KnowledgeCompiler` + `changeType: section_regenerate` |
| Version comparison    | `KnowledgeVersion.document` snapshots                  |
| Rollback              | New version with `changeType: restore`                 |
| Collaborative editing | Version append on each save; CRDT layer optional       |
| PDF / Markdown export | `sectionToCopyText`, placeholder export UI             |
| Knowledge graph       | New domain entities; compiler output unchanged         |

## UI

Route: `/ideas/[id]/knowledge`

- Section navigation (keyboard-accessible anchor links)
- Expandable sections (`<details>`)
- Read / edit modes
- Copy section to clipboard
- Generate / regenerate / save edits
- Export placeholders (Markdown, PDF, share, print)

## Security

- Server providers proxied through `/api/generate` — no API keys in client
- Generation requires completed interview (server-side validation on client compiler)
- Documents stored locally in IndexedDB

## Database (Dexie v6)

```
knowledgeVersions: id, ideaId, analysisId, versionNumber, createdAt
```

Upgrade migrates legacy `AIAnalysis.document` shapes via `legacyDocumentToKnowledge()`.
