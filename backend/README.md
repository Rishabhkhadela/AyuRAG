# AyuRAG Backend (FastAPI)

Implements P0–P2 + P7 from `../backend.md`: auth helpers, streaming `/query`,
and the Prakriti assessment endpoint. RAG retrieval (Milvus) is stubbed —
`/query` runs Gemini directly with conversation history + user prakriti context.

## 1. Prerequisites

- **Python 3.11+** (3.12 also fine)
- A **Supabase project** (free tier is enough)
- *(optional)* A **Google AI Studio API key** for Gemini. Without it, `/query`
  returns a canned reply so you can still test the full integration loop.

## 2. Database setup (one-time)

Open Supabase Dashboard → SQL Editor → paste the contents of
`sql/001_schema.sql` and run it. This creates `user_profiles`, `profiles`,
`conversations`, `messages`, `query_states` and enables RLS.

## 3. Install & configure

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate          # Windows
# source .venv/bin/activate       # macOS / Linux
pip install -r requirements.txt

cp .env.example .env
```

Then edit `.env` and fill in:

- `SUPABASE_URL` and `SUPABASE_ANON_KEY` — Supabase Dashboard → Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` — same page, "service_role" secret (server-only!)
- `SUPABASE_JWT_SECRET` — same page, "JWT Secret"
- `GOOGLE_API_KEY` — optional, get it from https://aistudio.google.com/apikey

## 4. Run

```bash
uvicorn app.main:app --reload --port 8000
```

Sanity check:
```
GET  http://localhost:8000/health   → {"status":"ok","gemini":true|false}
GET  http://localhost:8000/docs     → Swagger UI
```

## 5. Wire to the frontend

In `ayurag-ai-web-staging/.env.local` (the frontend folder), set:

```
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

The frontend axios + fetch calls have already been patched to send
`Authorization: Bearer <supabase-jwt>`. Restart `npm run dev` after editing.

## 6. Endpoints (all match the frontend contracts)

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/auth/forgot-password`     | none | Triggers Supabase recovery email (OTP) |
| POST | `/auth/verify-otp`          | none | Exchanges OTP for recovery access_token |
| POST | `/auth/reset-password`      | recovery token | Updates password |
| POST | `/auth/change-password`     | JWT  | Verifies old password, sets new |
| POST | `/query`                    | JWT  | **SSE** stream — `data: {type,data}\n` |
| POST | `/user/prakriti/determine`  | JWT  | Scores assessment, updates profile |
| GET  | `/health`                   | none | |

### Supabase email-template note

For the OTP flow to work, the Supabase **"Reset Password"** email template
must include `{{ .Token }}` somewhere in the body so the 6-digit code is
delivered to the user. Dashboard → Authentication → Email Templates → Reset
Password.

## 7. What's NOT yet implemented (see `../backend.md` §13)

- P3: Milvus collection + PDF ingestion CLI
- P4: real RAG (currently returns `sources: []`)
- P5: language detect + translate
- P6: `query_states` coreference memory
- P8: rate limiting, structured logging, Docker
