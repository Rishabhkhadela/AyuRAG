"""
Ingest PDFs into the pgvector RAG store.

Reads PDFs from `backend/data/` (or paths given on CLI), chunks them, embeds
each chunk via Gemini, and upserts to Supabase.

Idempotent: tracks SHA-256 of each file in `document_sources`. Re-running
with the same file is a no-op. Re-running with a modified file deletes the
old chunks and re-ingests.

Usage:
    python ingest.py                       # all PDFs in backend/data/
    python ingest.py --force               # re-ingest even if hash matches
    python ingest.py path/to/file.pdf      # specific file(s)
    python ingest.py --list                # show what's already ingested
"""

from __future__ import annotations

import argparse
import hashlib
import sys
import time
from pathlib import Path

from pypdf import PdfReader

from app.services import embeddings
from app.services.supabase_client import get_service_client

DATA_DIR = Path(__file__).parent / "data"
CHUNK_SIZE_CHARS = 1200   # ~250-400 tokens, comfortably under embed limits
CHUNK_OVERLAP = 150
EMBED_BATCH = 20          # gemini-embedding-001 has stricter limits than text-embedding-004
EMBED_DELAY_SEC = 13      # free tier is 5 RPM; one request per 13s = 4.6 RPM, safe


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 16), b""):
            h.update(block)
    return h.hexdigest()


def extract_pages(path: Path) -> list[tuple[int, str]]:
    """Returns [(page_number, page_text), ...]. Page numbers are 1-indexed."""
    reader = PdfReader(str(path))
    out: list[tuple[int, str]] = []
    for i, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            out.append((i, text))
    return out


def chunk_text(text: str, size: int = CHUNK_SIZE_CHARS, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """Split text into ~size-char chunks, preferring paragraph then sentence
    boundaries. Falls back to a sliding window if no good break is found."""
    text = text.strip()
    if len(text) <= size:
        return [text] if text else []

    chunks: list[str] = []
    start = 0
    n = len(text)
    while start < n:
        end = min(start + size, n)
        if end < n:
            # Prefer breaking at \n\n, then \n, then ". ", then " ".
            window = text[start:end]
            for sep in ("\n\n", "\n", ". ", " "):
                idx = window.rfind(sep)
                if idx > size * 0.5:  # don't break too early
                    end = start + idx + len(sep)
                    break
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= n:
            break
        start = max(end - overlap, start + 1)
    return chunks


def build_chunks_for_file(path: Path) -> list[dict]:
    """Returns chunk dicts ready for embedding + insert."""
    pages = extract_pages(path)
    out: list[dict] = []
    chunk_index = 0
    for page_no, page_text in pages:
        for piece in chunk_text(page_text):
            out.append({
                "source": path.name,
                "page": page_no,
                "chunk_index": chunk_index,
                "content": piece,
            })
            chunk_index += 1
    return out


def already_ingested(source: str, sha256: str) -> bool:
    sb = get_service_client()
    res = sb.table("document_sources").select("sha256").eq("source", source).limit(1).execute()
    return bool(res.data and res.data[0]["sha256"] == sha256)


def delete_existing(source: str) -> None:
    """Wipe prior chunks + source row so we can re-ingest cleanly."""
    sb = get_service_client()
    # Chunks cascade via FK, but be explicit so we can run before the FK exists.
    sb.table("document_chunks").delete().eq("source", source).execute()
    sb.table("document_sources").delete().eq("source", source).execute()


def ingest_file(path: Path, force: bool = False) -> int:
    if not path.exists():
        print(f"  skip: file not found: {path}")
        return 0
    if path.suffix.lower() != ".pdf":
        print(f"  skip: not a PDF: {path.name}")
        return 0

    digest = sha256_file(path)
    if not force and already_ingested(path.name, digest):
        print(f"  skip: {path.name} unchanged (sha256 match)")
        return 0

    print(f"  reading {path.name} ...")
    chunks = build_chunks_for_file(path)
    if not chunks:
        print("  skip: no extractable text")
        return 0
    print(f"  {len(chunks)} chunks, embedding ...")

    # Embed in batches. Sleep between batches to respect the 5 RPM free-tier limit.
    t0 = time.time()
    vectors: list[list[float]] = []
    n_batches = (len(chunks) + EMBED_BATCH - 1) // EMBED_BATCH
    for bi, i in enumerate(range(0, len(chunks), EMBED_BATCH), start=1):
        batch_texts = [c["content"] for c in chunks[i : i + EMBED_BATCH]]
        print(f"  batch {bi}/{n_batches} ({len(batch_texts)} chunks) ...", flush=True)
        vectors.extend(embeddings.embed_batch(batch_texts, task_type="RETRIEVAL_DOCUMENT"))
        if bi < n_batches:
            time.sleep(EMBED_DELAY_SEC)
    embed_secs = time.time() - t0
    print(f"  embedded in {embed_secs:.1f}s")

    delete_existing(path.name)

    sb = get_service_client()
    sb.table("document_sources").insert({
        "source": path.name,
        "sha256": digest,
        "chunk_count": len(chunks),
    }).execute()

    # Insert chunks in batches of 200 to keep request payload sane.
    rows = [
        {**c, "embedding": vectors[i]}
        for i, c in enumerate(chunks)
    ]
    INSERT_BATCH = 200
    for i in range(0, len(rows), INSERT_BATCH):
        sb.table("document_chunks").insert(rows[i : i + INSERT_BATCH]).execute()

    print(f"  done: {path.name} -> {len(chunks)} chunks")
    return len(chunks)


def list_ingested() -> None:
    sb = get_service_client()
    res = sb.table("document_sources").select("*").order("ingested_at", desc=True).execute()
    if not res.data:
        print("(nothing ingested yet)")
        return
    print(f"{'source':<50} {'chunks':>8}  ingested_at")
    print("-" * 90)
    for row in res.data:
        print(f"{row['source']:<50} {row['chunk_count']:>8}  {row['ingested_at']}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Ingest PDFs into pgvector RAG store.")
    parser.add_argument("paths", nargs="*", help="PDF files (default: all PDFs in backend/data/)")
    parser.add_argument("--force", action="store_true", help="re-ingest even if file is unchanged")
    parser.add_argument("--list", action="store_true", help="show currently ingested sources")
    args = parser.parse_args()

    if args.list:
        list_ingested()
        return 0

    if args.paths:
        paths = [Path(p) for p in args.paths]
    else:
        if not DATA_DIR.exists():
            print(f"data dir not found: {DATA_DIR}")
            return 1
        paths = sorted(DATA_DIR.glob("*.pdf"))
        if not paths:
            print(f"no PDFs in {DATA_DIR}")
            return 0

    total = 0
    for p in paths:
        print(f"\n{p.name}:")
        total += ingest_file(p, force=args.force)

    print(f"\nTotal chunks ingested this run: {total}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
