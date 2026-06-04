-- pgvector-backed RAG store.
-- Run once in Supabase SQL Editor.

create extension if not exists vector;

-- One row per ingested PDF (or any source doc). Used for idempotency.
create table if not exists document_sources (
  source        text primary key,            -- e.g. "Ayurveda.pdf"
  sha256        text not null,               -- hex digest of the file bytes
  chunk_count   int  not null default 0,
  ingested_at   timestamptz not null default now()
);

-- One row per chunk. 768 = Gemini text-embedding-004 dimensions.
create table if not exists document_chunks (
  id           uuid primary key default gen_random_uuid(),
  source       text not null references document_sources(source) on delete cascade,
  page         int,
  chunk_index  int  not null,
  content      text not null,
  embedding    vector(768) not null,
  created_at   timestamptz not null default now()
);

-- HNSW index for fast cosine-similarity search. Google embeddings are
-- L2-normalized, so cosine == inner-product semantically.
create index if not exists document_chunks_embedding_hnsw
  on document_chunks
  using hnsw (embedding vector_cosine_ops);

-- Cheap filter index for re-ingestion deletes.
create index if not exists document_chunks_source_idx on document_chunks(source);

-- RLS: only the backend (service role) reads/writes this. End-users never
-- touch it directly, so we just lock the table down.
alter table document_sources enable row level security;
alter table document_chunks  enable row level security;

drop policy if exists "no_public_access_sources" on document_sources;
drop policy if exists "no_public_access_chunks"  on document_chunks;
-- Empty policy set = nothing is allowed for anon/authenticated.
-- Service role bypasses RLS, so backend ingestion + retrieval still works.

-- Similarity search RPC. Called from the backend via supabase.rpc("match_chunks", ...)
create or replace function match_chunks(
  query_embedding      vector(768),
  match_count          int   default 5,
  similarity_threshold float default 0.25
)
returns table (
  id           uuid,
  source       text,
  page         int,
  chunk_index  int,
  content      text,
  similarity   float
)
language sql
stable
as $$
  select
    c.id,
    c.source,
    c.page,
    c.chunk_index,
    c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from document_chunks c
  where 1 - (c.embedding <=> query_embedding) > similarity_threshold
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
