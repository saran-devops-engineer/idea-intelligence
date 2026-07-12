# 13 — Security Plan

---

## Goals

Protect API keys · validate untrusted model/import inputs · reduce XSS · secure route handlers · honest privacy disclosure.

---

## Trust Boundaries

```mermaid
flowchart LR
  Device[Device IndexedDB] -->|TLS| API[Vercel Routes]
  API -->|Keys| Vendors[AI Vendors]
```

---

## Controls

| Area       | Control                                                                   |
| ---------- | ------------------------------------------------------------------------- |
| Secrets    | Server env only (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`) |
| Public env | `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_VERSION` only for non-secrets    |
| Validation | Zod on all API + import bundles                                           |
| Output     | React text escaping; no raw HTML from LLM                                 |
| Headers    | CSP (compatible), nosniff, referrer policy, permissions-policy (mic)      |
| Uploads    | Audio size limits                                                         |
| Errors     | No stack/key leakage                                                      |
| Privacy    | Online mode disclosure; Offline Mode; delete/export controls              |

---

## Threats & Mitigations

| Threat                          | Mitigation                                             |
| ------------------------------- | ------------------------------------------------------ |
| Key theft via bundle            | Never `NEXT_PUBLIC` secrets                            |
| Prompt injection via transcript | Schema-only outputs; no tool side-effects in v1        |
| Malicious import JSON           | Zod + explicit field mapping                           |
| Public deployment abuse         | Optional future shared-secret header; rate limit later |

---

## Release Security Checklist

- [ ] `.env.example` placeholders only
- [ ] `pnpm audit` reviewed
- [ ] API Zod coverage
- [ ] CSP tested with SW/PWA
- [ ] No secrets in client source maps

Full narrative threat model also covered historically in earlier drafts; this plan is binding.
