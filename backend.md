# AyuRAG Backend — Build Plan

This document is the concrete plan for the FastAPI backend that the existing Next.js frontend at `ayurag-ai-web-staging/` will talk to. Every endpoint, payload, and Supabase table below was reverse-engineered from the actual frontend code — not from `backend_schema.md` alone — so the contracts here match what the frontend already sends.

---

## 1. Goal & Scope

Build a FastAPI service that:

1. Serves the four auth helper endpoints the frontend calls via axios (`api.ts` → `NEXT_PUBLIC_BACKEND_URL`).
2. Serves the streaming RAG chat endpoint (`POST /query`) over Server-Sent Events.
3. Serves the Prakriti assessment endpoint (`POST /user/prakriti/determine`).
4. Persists user messages, assistant answers, sources, dynamic questions, and conversation titles into Supabase (the frontend reads these directly from `messages` / `conversations` tables — it never inserts assistant messages itself).
5. Runs the RAG pipeline: language detect → translate → embed → Milvus retrieve → cross-encoder rerank → Gemini generate → citation + follow-up extraction.

Out of scope for v1 (UI stubs only on the frontend, no backend calls):
- Library / document management
- Voice interface
- WhatsApp integration

---

## 2. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Web framework | **FastAPI** + Uvicorn | Already named in schema; SSE-friendly via `StreamingResponse` |
| Auth verification | Supabase JWT (HS256, project JWT secret) | Frontend already holds a Supabase session |
| DB | Supabase Postgres via `supabase-py` (service-role key, server-side only) | Frontend already reads same tables |
| Vector DB | **Milvus** (standalone) | Per schema; ships in docker-compose with MinIO + ETCD |
| Embeddings | `sentence-transformers/multilingual-e5-large` (or `BAAI/bge-m3` for multilingual) | Handles EN / HI / GU / Hinglish |
| Reranker | `cross-encoder/ms-marco-MiniLM-L-6-v2` (or `BAAI/bge-reranker-v2-m3` for multilingual) | |
| LLM | **Google Gemini** (`gemini-2.0-flash` for streaming chat, `gemini-2.0-flash-lite` for utility calls) | Per schema |
| Language detect | `lingua-py` or `fasttext-langdetect` | Handles Hinglish better than `langdetect` |
| Translation | Gemini (zero-shot) — cheaper than a separate NMT service for v1 | |
| PDF ingestion | `pypdf` + `unstructured` for cleanup | |
| Background jobs | FastAPI `BackgroundTasks` (v1); upgrade to RQ/Celery if ingestion grows | |

---

## 3. Project Structure

Create a sibling directory at the repo root:

```
ayurag-ai-web-staging/
├── ayurag-ai-web-staging/        # existing Next.js frontend (do not touch)
└── backend/                      # NEW — FastAPI service
    ├── pyproject.toml            # or requirements.txt
    ├── .env.example
    ├── Dockerfile
    ├── docker-compose.yml        # Milvus + MinIO + ETCD + backend
    ├── README.md
    └── app/
        ├── main.py               # FastAPI app, CORS, router include
        ├── config.py             # pydantic-settings, reads .env
        ├── deps.py               # JWT bearer dependency, Supabase + Milvus singletons
        │
        ├── routers/
        │   ├── auth.py           # /auth/forgot-password, verify-otp, reset-password, change-password
        │   ├── chat.py           # POST /query  (SSE)
        │   └── prakriti.py       # POST /user/prakriti/determine
        │
        ├── services/
        │   ├── supabase_client.py  # service-role client (server-only)
        │   ├── gemini.py           # streaming + non-streaming wrappers
        │   ├── embeddings.py       # cached model load
        │   ├── milvus.py           # collection setup, search
        │   ├── reranker.py
        │   ├── translator.py
        │   ├── lang_detect.py
        │   ├── memory.py           # conversation memory / coreference
        │   ├── citations.py        # parse [1], [2] markers; dedupe sources
        │   ├── followups.py        # generate dynamic questions
        │   └── prakriti.py         # score dosha questionnaire
        │
        ├── pipeline/
        │   └── rag.py              # orchestrates detect → translate → retrieve → rerank → generate
        │
        ├── schemas/                # pydantic models for every request/response
        │   ├── auth.py
        │   ├── chat.py
        │   └── prakriti.py
        │
        └── ingestion/
            ├── pdf_loader.py
            ├── chunker.py
            └── ingest.py           # CLI: `python -m app.ingestion.ingest path/to/pdf`
```

---

## 4. Environment Variables

`backend/.env` (and matching `.env.example`):

```env
# --- Supabase (server-side, NEVER expose to client) ---
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_JWT_SECRET=<jwt-secret-from-supabase-settings/api>  # used to verify incoming JWTs

# --- Gemini ---
GOOGLE_API_KEY=<key>
GEMINI_MODEL=gemini-2.0-flash
GEMINI_UTILITY_MODEL=gemini-2.0-flash-lite

# --- Milvus ---
MILVUS_HOST=localhost
MILVUS_PORT=19530
MILVUS_COLLECTION=ayurag_documents

# --- Server ---
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
CORS_ORIGINS=http://localhost:3000,http://192.168.0.119:3000

# --- Models ---
EMBEDDING_MODEL=BAAI/bge-m3
RERANKER_MODEL=BAAI/bge-reranker-v2-m3
RAG_TOP_K=20
RAG_RERANK_K=5
```

Then update the frontend `.env.local`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

---

## 5. Supabase Schema

The frontend already reads/writes against the following tables. Some columns referenced in the code don't appear in `backend_schema.md` — add them. Run as SQL in the Supabase SQL editor:

```sql
-- main user record, one row per auth user
create table if not exists user_profiles (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  dob               date,
  gender            text check (gender in ('male','female','other')),
  prakriti          text check (prakriti in ('Vata','Pitta','Kapha')),
  preferred_language text default 'en',
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- main + sub profiles (family members, etc.)
create table if not exists profiles (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  name            text not null,
  dob             date,
  gender          text check (gender in ('male','female','other')),
  prakriti        text,
  is_generic      boolean default false,
  "is_UserProfile" boolean default false,   -- frontend uses this exact camelCase
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);
create index on profiles(user_id);

-- one conversation = one chat thread
create table if not exists conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  profile_id  uuid references profiles(id) on delete set null,
  title       text,
  language    text default 'en',           -- frontend sets this on insert
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);
create index on conversations(user_id, profile_id);

-- one row per user turn and per assistant turn
create table if not exists messages (
  id                 uuid primary key default gen_random_uuid(),
  conversation_id    uuid not null references conversations(id) on delete cascade,
  role               text not null check (role in ('user','assistant')),
  answer             text not null,                 -- frontend reads `answer` for both roles
  sources            jsonb default '[]'::jsonb,
  dynamic_questions  jsonb default '[]'::jsonb,
  agent_state        jsonb,
  detected_language  text,
  needs_followup     boolean default false,
  title              text,
  created_at         timestamptz default now()
);
create index on messages(conversation_id, created_at);

-- short-term memory for coreference / "it" / "that"
create table if not exists query_states (
  session_id  uuid primary key references conversations(id) on delete cascade,
  query_state jsonb not null default '{}'::jsonb,
  updated_at  timestamptz default now()
);
```

### Row-Level Security

The frontend uses the **anon** key + the user's JWT to read these tables. Enable RLS and add policies so users only see their own rows:

```sql
alter table user_profiles enable row level security;
alter table profiles      enable row level security;
alter table conversations enable row level security;
alter table messages      enable row level security;

create policy "own user_profile"      on user_profiles for all using (auth.uid() = user_id);
create policy "own profiles"          on profiles      for all using (auth.uid() = user_id);
create policy "own conversations"     on conversations for all using (auth.uid() = user_id);
create policy "own conversation msgs" on messages      for all using (
  exists (select 1 from conversations c where c.id = messages.conversation_id and c.user_id = auth.uid())
);
```

The backend bypasses RLS by using the **service-role** key, so it can insert assistant messages on behalf of the user.

---

## 6. API Endpoints — Exact Contracts

All endpoints share `Content-Type: application/json`. Endpoints marked **JWT** expect `Authorization: Bearer <supabase-access-token>`. (The frontend axios instance currently does NOT attach the header — see §11 for the small frontend patch.)

### 6.1 `POST /auth/forgot-password` — public

Frontend caller: `AuthSlice.forgotPassword`, `OtpClient.tsx:76`.

Request:
```json
{ "email": "user@example.com" }
```
Response (200):
```json
{ "status_code": 200, "status_message": "OTP sent to email" }
```
Implementation: call `supabase.auth.admin.generate_link(type='recovery', email=...)` or use Supabase's `resetPasswordForEmail` and email the 6-digit OTP via your SMTP. Store the OTP hash + expiry (5 min) in a `password_resets` helper table.

### 6.2 `POST /auth/verify-otp` — public

Request:
```json
{ "email": "user@example.com", "otp": "123456" }
```
Response (200):
```json
{
  "status_code": 200,
  "status_message": "OTP verified",
  "data": { "access_token": "<short-lived recovery token>" }
}
```
The frontend uses `data.access_token` as a bearer for `/auth/reset-password`. Issue a JWT signed with `SUPABASE_JWT_SECRET` (5-min TTL, `aud="recovery"`).

### 6.3 `POST /auth/reset-password` — recovery token

Request:
```json
{ "access_token": "<from verify-otp>", "new_password": "<new>" }
```
Response (200):
```json
{ "status_code": 200, "status_message": "Password reset successful" }
```
Implementation: verify recovery JWT → `supabase.auth.admin.update_user_by_id(user_id, {'password': new_password})`.

### 6.4 `POST /auth/change-password` — JWT

Frontend caller: `SecurityTab.tsx:59`.

Request:
```json
{
  "access_token": "<current supabase jwt>",
  "email": "user@example.com",
  "old_password": "<old>",
  "new_password": "<new>"
}
```
Response (200):
```json
{ "status_message": "Password changed" }
```
Implementation: re-authenticate with `signInWithPassword({email, old_password})` → on success, admin update password.

### 6.5 `POST /query` — JWT — **SSE stream**

Frontend caller: `DashboardSlice.sendQuery` (uses `fetch`, not axios, and reads `response.body` as a stream).

Request:
```json
{
  "conversation_id": "<uuid created by frontend>",
  "user_id": "<uuid>",
  "profile_id": "<uuid|null>",
  "age": "32",
  "gender": "male",
  "language": "en",
  "question": "I have migraine and acidity"
}
```

Response: `text/event-stream`. Each event is a single line `data: {json}\n` (the frontend splits on `\n`, not `\n\n` — see `DashboardSlice.tsx:326`). Two event types:

```
data: {"type":"chunk","data":"Based on "}
data: {"type":"chunk","data":"your symptoms..."}
...
data: {"type":"final_data","data": {
  "answer": "Based on your symptoms...\n[1][2]",
  "sources": [
    {"citation_id": 1, "text": "...", "page": 34, "chapter": "Headaches",
     "source": "Ayurvedic Handbook", "disease": "migraine"}
  ],
  "dynamic_questions": ["How long have you had migraine?", "..."],
  "agent_state": {"diseases":["migraine","acidity"]},
  "detected_language": "en",
  "needs_followup": true,
  "title": "Migraine and acidity remedies"
}}
```

**Persistence (backend-side):** before opening the stream, insert the user message; once `final_data` is built, insert the assistant message and update `conversations.title` if currently null. The frontend re-fetches conversations after `sendQuery` resolves, so the new title shows up automatically.

### 6.6 `POST /user/prakriti/determine` — JWT

Frontend caller: `DashboardSlice.determinePrakriti`, `WelcomeModal.tsx:106`.

Request (from `Questions.ts`, 6 questions):
```json
{
  "user_id": "<uuid>",
  "profile_id": "<uuid|null>",      // null → updating main user_profiles row
  "gender": "male",
  "dob": "1992-04-15",
  "new_profile_name": "Self",        // populated only when creating a sub-profile
  "answers": [
    {"topic":"Body Frame","question":"...","answer":"Thin, light frame"},
    {"topic":"Skin","question":"...","answer":"Dry, rough"},
    ...
  ]
}
```
Response (200):
```json
{
  "data": {
    "prakriti": "Vata",
    "reasoning": "Predominantly Vata traits across frame, skin, and digestion.",
    "profile_id": "<uuid>"   // only present when a new sub-profile was created
  }
}
```

Implementation:
1. Score each answer (each option maps to one dosha; majority wins).
2. If `profile_id` is null:
   - update `user_profiles.prakriti` for `user_id`.
3. Else if `profile_id` is provided and exists → update `profiles.prakriti`.
4. Else if `new_profile_name` is non-empty → insert a new row in `profiles` and return its id.

### 6.7 (Out of scope) `POST /api/delete-user`

This already exists as a **Next.js route** at `src/app/api/delete-user/route.ts`. Leave it on the frontend — it uses the service-role key in a Node runtime and is not a FastAPI concern.

---

## 7. End-to-End Flows

### 7.1 Chat turn

```
User types in DashboardHome
  │
  ├─ Frontend: insert into conversations (if first turn)
  │     {user_id, profile_id, language:"en"}
  │
  ├─ Frontend dispatch(sendUserMessage) → optimistic UI
  │
  ├─ Frontend fetch POST /query (SSE)        ──► Backend
  │                                              │
  │                                              ├─ verify JWT
  │                                              ├─ insert user message row
  │                                              ├─ load conversation history + query_states
  │                                              ├─ RAG pipeline (see §8)
  │                                              ├─ stream chunks as `data: {"type":"chunk",...}`
  │                                              ├─ on completion: stream final_data
  │                                              ├─ insert assistant message row (with sources, etc.)
  │                                              └─ update conversations.title if null
  │
  └─ Frontend reads chunks → updateAiResponseChunk → final_data → updateAiResponseFinal
        Then re-fetches conversations to refresh sidebar title.
```

### 7.2 Prakriti assessment

```
WelcomeModal collects 6 answers
  │
  └─ POST /user/prakriti/determine ─► Backend
                                       │
                                       ├─ verify JWT
                                       ├─ score doshas
                                       ├─ upsert user_profiles.prakriti
                                       │   or insert profiles row (sub-profile)
                                       └─ return {prakriti, reasoning, profile_id?}
  │
  └─ Frontend dispatch(fetchUpdatedPrakriti) — reads back from Supabase directly
```

---

## 8. RAG Pipeline (`app/pipeline/rag.py`)

```python
async def run_rag(question, conv_id, user_id, profile_id, age, gender, lang_hint):
    # 1. Language detect (Hinglish handled: detect script + token mix)
    src_lang = detect_language(question)  # "en" | "hi" | "gu" | "hi-en"

    # 2. Translate to English for retrieval (Gemini utility model, 1-shot)
    en_query = question if src_lang == "en" else translate(question, "en")

    # 3. Coreference resolution from query_states
    state = load_query_state(conv_id)         # {"diseases": [...]}
    en_query = resolve_pronouns(en_query, state)

    # 4. Embed + Milvus search (top_k = 20)
    vec = embed(en_query)
    hits = milvus.search(vec, top_k=20, filter=None)

    # 5. Cross-encoder rerank → keep top 5
    reranked = rerank(en_query, hits, k=5)

    # 6. Build context with citation markers [1]..[5]
    context = build_context(reranked)
    prompt = build_prompt(
        user={"age": age, "gender": gender, "prakriti": load_prakriti(user_id, profile_id)},
        history=load_recent_messages(conv_id, n=6),
        context=context,
        question=en_query,
    )

    # 7. Stream from Gemini
    async for chunk in gemini.stream(prompt):
        yield {"type": "chunk", "data": chunk}

    answer_en = collected_chunks

    # 8. Translate response back to src_lang if needed
    answer = answer_en if src_lang == "en" else translate(answer_en, src_lang)

    # 9. Citations: parse [n] markers, dedupe, map back to source metadata
    sources = extract_sources(answer, reranked)

    # 10. Followups (utility Gemini call)
    dynamic_questions = generate_followups(answer_en, state)

    # 11. Title (first turn only)
    title = generate_title(question, answer_en) if is_first_turn(conv_id) else None

    # 12. Update query_states with new diseases / topics mentioned
    save_query_state(conv_id, update_state(state, answer_en))

    yield {"type": "final_data", "data": {
        "answer": answer,
        "sources": sources,
        "dynamic_questions": dynamic_questions,
        "agent_state": state,
        "detected_language": src_lang,
        "needs_followup": bool(dynamic_questions),
        "title": title,
    }}
```

### Milvus collection schema

```python
fields = [
    FieldSchema("id",        DataType.INT64, is_primary=True, auto_id=True),
    FieldSchema("text",      DataType.VARCHAR, max_length=4096),
    FieldSchema("embedding", DataType.FLOAT_VECTOR, dim=1024),   # bge-m3 = 1024
    FieldSchema("page",      DataType.INT64),
    FieldSchema("chapter",   DataType.VARCHAR, max_length=256),
    FieldSchema("disease",   DataType.VARCHAR, max_length=128),
    FieldSchema("source",    DataType.VARCHAR, max_length=256),
]
index = {"index_type": "IVF_FLAT", "metric_type": "IP", "params": {"nlist": 1024}}
```

---

## 9. Auth Middleware (`app/deps.py`)

```python
from fastapi import Depends, HTTPException, Header
from jose import jwt
from .config import settings

async def current_user(authorization: str = Header(...)) -> dict:
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization[7:]
    try:
        payload = jwt.decode(
            token,
            settings.SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated",
        )
    except jwt.JWTError as e:
        raise HTTPException(401, f"Invalid token: {e}")
    return {"user_id": payload["sub"], "email": payload.get("email")}
```

Use as `user=Depends(current_user)` on every protected route. Reject `/query` if `user_id` in the body doesn't match `user["user_id"]`.

---

## 10. CORS

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)
```

---

## 11. Small Frontend Patches Required

The frontend code already exists — these are the minimum edits to make it talk to this backend cleanly. Apply only after the backend boots.

1. **Attach Supabase JWT to axios.** In `src/services/api.ts`, add a request interceptor that pulls the current session token:

   ```ts
   import { supabase } from "@/lib/SupabaseClient";

   api.interceptors.request.use(async (cfg) => {
     const { data } = await supabase.auth.getSession();
     if (data.session?.access_token) {
       cfg.headers.Authorization = `Bearer ${data.session.access_token}`;
     }
     return cfg;
   });
   ```

2. **Attach JWT to the streaming fetch.** In `DashboardSlice.sendQuery`, get the session and add `Authorization` to the `fetch` headers next to `Content-Type`.

3. **Wire `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000`** in `.env.local` and restart `npm run dev`.

No frontend behavioral changes beyond auth headers.

---

## 12. Local Run

`backend/docker-compose.yml` brings up Milvus + MinIO + ETCD + the backend; the frontend stays on `npm run dev` outside Docker for fast iteration.

```bash
# one-time
cd backend
cp .env.example .env   # fill in keys
docker compose up -d milvus minio etcd
uv pip install -r requirements.txt   # or: pip install -e .

# ingest reference PDFs
python -m app.ingestion.ingest data/ayurvedic_handbook.pdf

# run API
uvicorn app.main:app --reload --port 8000

# in another terminal — frontend
cd ../ayurag-ai-web-staging
npm run dev
```

Full Docker (for staging):
```bash
docker compose up --build
```

---

## 13. Build Order (phased)

A working chat path is more valuable than a complete one. Ship in this order; each phase ends with a demoable feature.

| Phase | Deliverable | Touches |
|---|---|---|
| **P0 — Skeleton** | FastAPI app boots, `/health` returns 200, CORS open, JWT dependency verifies a real Supabase token. | `main.py`, `config.py`, `deps.py` |
| **P1 — Auth helpers** | `/auth/forgot-password`, `verify-otp`, `reset-password`, `change-password` all work end-to-end against Supabase admin API. Frontend forgot-password flow goes green. | `routers/auth.py` |
| **P2 — Static chat** | `POST /query` returns a hard-coded SSE stream (`"hello world"` chunks + a fake `final_data`). Persists user + assistant messages. Frontend renders streaming text + saves to history. **This is the integration milestone.** | `routers/chat.py`, `services/supabase_client.py` |
| **P3 — Milvus + ingestion** | One PDF ingested. `app/ingestion/ingest.py` CLI works. Milvus search returns relevant chunks for an English query. | `ingestion/*`, `services/milvus.py`, `services/embeddings.py` |
| **P4 — Real RAG (English only)** | `/query` runs full retrieve → rerank → Gemini stream → citations → followups, in English only. | `pipeline/rag.py`, `services/gemini.py`, `services/reranker.py`, `services/citations.py`, `services/followups.py` |
| **P5 — Multilingual** | Language detect + translate in/out for Hindi, Gujarati, Hinglish. | `services/lang_detect.py`, `services/translator.py` |
| **P6 — Memory** | `query_states` table populated; pronouns resolved across turns. | `services/memory.py` |
| **P7 — Prakriti** | `POST /user/prakriti/determine` lives. Onboarding + WelcomeModal flows green. | `routers/prakriti.py`, `services/prakriti.py` |
| **P8 — Hardening** | Rate limiting (per user_id), structured logging, error envelopes, healthcheck + readiness probes, Docker image. | cross-cutting |

---

## 14. Acceptance Tests

After each phase, run these against the running frontend at `localhost:3000`:

- **P1:** Sign up → click "Forgot password" → email arrives → enter OTP → set new password → log in.
- **P2:** Open chat, send "hello" → see streaming dots in UI, see fake answer appear, refresh page → message persists in sidebar history.
- **P4:** Send "What are remedies for migraine?" → answer contains `[1]` markers → clicking citation opens drawer with real source text + page number.
- **P5:** Send "मुझे माइग्रेन है" → answer comes back in Hindi → `detected_language: "hi"` in the stored message.
- **P7:** Complete onboarding for a new account → `user_profiles.prakriti` is set → Profile tab displays the dosha.

---

## 15. Known Gotchas (from reading the frontend)

1. SSE splitter is `\n`, not `\n\n` (`DashboardSlice.tsx:326`). Emit one event per single newline — `data: {...}\n` — or the frontend will buffer indefinitely.
2. Frontend creates the conversation row itself before calling `/query` (`DashboardHome.tsx:264`). Backend must NOT create a duplicate; just insert messages against the `conversation_id` it receives.
3. The column is `"is_UserProfile"` (camelCase, quoted) — Postgres lowercases unquoted identifiers, so SQL must keep the quotes.
4. Both user and assistant rows store text in a column called `answer` (not `content`) — the frontend reads `msg.answer` for both roles (`loadConversationMessages` + chat list rendering).
5. The frontend reads `messages` directly via the Supabase anon key. Backend writes must happen with the service role so they bypass RLS, but the columns/types must match exactly or the frontend rendering breaks silently.
6. `sources[].citation_id` is the 1-based number embedded in the answer as `[1]`, `[2]`; the frontend's `CitationDrawer` matches on this field (`DashboardHome.tsx:306`).
7. The frontend axios instance has no auth header today (`api.ts`). Until §11 patch is applied, the backend can fall back to trusting `user_id` in the body — but lock it down with JWT before any non-local deployment.
