# Deployment (Vercel)

## 1. Push repository

```bash
git remote add origin <your-repo>
git push -u origin main
```

## 2. Import on Vercel

1. New Project → import the repo
2. Framework preset: **Next.js**
3. Root directory: `.`
4. Build command: `npm run build`
5. Output: default Next.js

## 3. Environment variables

Set in Vercel Project Settings → Environment Variables:

| Name | Required | Notes |
|---|---|---|
| `OPENAI_API_KEY` | Recommended | Enables Whisper + GPT + embeddings |
| `OPENAI_CHAT_MODEL` | Optional | Default `gpt-4o` |
| `OPENAI_TRANSCRIBE_MODEL` | Optional | Default `whisper-1` |
| `OPENAI_EMBEDDING_MODEL` | Optional | Default `text-embedding-3-small` |
| `NEXT_PUBLIC_APP_URL` | Optional | Public URL |

Without `OPENAI_API_KEY`, use **Settings → Offline Mode** (mock provider).

## 4. Verify

- Production URL loads on mobile
- Install via browser Add to Home Screen
- Record → interview → idea save works
- Refresh browser: ideas still present (IndexedDB)
- Export JSON downloads

## 5. Notes

- IndexedDB is per-browser/device. Export backups regularly.
- HTTPS is required for mic + service worker (Vercel provides this).
- If installability fails, confirm `/manifest.webmanifest` and `/sw.js` are reachable.
