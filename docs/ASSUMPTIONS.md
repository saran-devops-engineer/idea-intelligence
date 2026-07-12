# Assumptions

Documented product/engineering assumptions for Idea Intelligence:

1. **Personal use only** — no accounts, sync, or multi-device conflict resolution beyond JSON export/import.
2. **OpenAI default** — Whisper + chat + embeddings via `OPENAI_API_KEY`. Offline Mode uses deterministic mock providers.
3. **Future providers** — Anthropic/Gemini/Ollama/DeepSeek IDs exist in settings and registry; unimplemented adapters currently resolve to mock so the UI remains future-ready without hardcoding a single vendor in the domain layer.
4. **Interview stopping** — model returns `done` + progress; depth setting biases question count.
5. **Related ideas** — cosine similarity on embeddings when present; keyword overlap fallback otherwise.
6. **Search** — Fuse.js client-side is always available; true embedding query search can be added by calling `/api/embeddings` from the search UI later without schema changes.
7. **PWA icons** — SVG icons ship for installability; raster PNGs can replace them later for broader iOS coverage.
