# 17 — Risk Assessment

| ID  | Risk                                | L   | I   | Mitigation                                  |
| --- | ----------------------------------- | --- | --- | ------------------------------------------- |
| R1  | Mobile mic/permission fragmentation | H   | H   | Permission UX, mime detect, playback/retry  |
| R2  | Poor/empty STT                      | H   | H   | Min duration, retry, manual transcript edit |
| R3  | LLM schema drift                    | M   | H   | Zod + repair; CI fixtures                   |
| R4  | Provider outage/429                 | M   | M   | Offline mock, backoff, depth limits         |
| R5  | API cost                            | M   | M   | Depth presets, model env overrides          |
| R6  | Local data loss                     | M   | H   | Export nudges, import path                  |
| R7  | Audio quota                         | M   | M   | Optional delete-after-STT, warnings         |
| R8  | iOS PWA limits                      | H   | M   | Install instructions, icon set              |
| R9  | Hydration bugs                      | M   | M   | Client-only relative dates                  |
| R10 | Interview fatigue                   | M   | M   | Depth + stop criteria                       |
| R11 | Weak semantic search                | M   | M   | Fuse + AI search assist + backfill          |
| R12 | Secret leakage                      | L   | C   | Standards + review                          |
| R13 | Scope creep                         | H   | H   | ADK non-goals + phase gates                 |
| R14 | Prompt regression                   | M   | M   | Version + rubric                            |
| R15 | Privacy (vendor audio/text)         | M   | H   | Disclosure + Offline Mode                   |

### Contingencies

No keys → Offline Mode  
Network fail mid-interview → draft + retry  
Embed fail → keyword relations/search

Revisit after Recording, Generation, and pre-prod.
