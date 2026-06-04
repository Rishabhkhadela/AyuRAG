import math
import time
from functools import lru_cache

from google import genai
from google.genai import errors, types

from ..config import get_settings

# gemini-embedding-001 supports Matryoshka output dims (128, 256, 512, 768,
# 1536, 3072). We pick 768 to match our SQL schema (vector(768)) — small
# enough for HNSW on Supabase free tier, large enough to be useful.
EMBED_MODEL = "gemini-embedding-001"
EMBED_DIM = 768


@lru_cache(maxsize=1)
def _client() -> genai.Client:
    # Cached so the underlying httpx pool isn't GC'd between calls
    # (avoids "Cannot send a request, as the client has been closed").
    return genai.Client(api_key=get_settings().GOOGLE_API_KEY)


def _l2_normalize(v: list[float]) -> list[float]:
    # gemini-embedding-001 only returns L2-normalized vectors at the default
    # 3072 dims. For any other output_dimensionality we must normalize ourselves,
    # otherwise pgvector's cosine distance is meaningless.
    norm = math.sqrt(sum(x * x for x in v))
    if norm == 0:
        return v
    return [x / norm for x in v]


def _config(task_type: str) -> types.EmbedContentConfig:
    return types.EmbedContentConfig(
        task_type=task_type,
        output_dimensionality=EMBED_DIM,
    )


def _call_with_retry(contents, task_type: str, *, max_retries: int = 5):
    """Calls embed_content with exponential backoff on 429 RESOURCE_EXHAUSTED.
    Free tier is 5 RPM / 100 RPD on gemini-embedding-001."""
    delay = 15.0
    for attempt in range(max_retries + 1):
        try:
            return _client().models.embed_content(
                model=EMBED_MODEL,
                contents=contents,
                config=_config(task_type),
            )
        except errors.ClientError as e:
            is_429 = getattr(e, "code", None) == 429 or "RESOURCE_EXHAUSTED" in str(e)
            if not is_429 or attempt == max_retries:
                raise
            print(f"  rate limited; sleeping {delay:.0f}s (attempt {attempt + 1}/{max_retries})")
            time.sleep(delay)
            delay = min(delay * 2, 120)


def embed_one(text: str, task_type: str = "RETRIEVAL_QUERY") -> list[float]:
    """Embed a single string. Use RETRIEVAL_QUERY for user queries,
    RETRIEVAL_DOCUMENT for stored chunks."""
    res = _call_with_retry(text, task_type)
    return _l2_normalize(list(res.embeddings[0].values))


def embed_batch(texts: list[str], task_type: str = "RETRIEVAL_DOCUMENT") -> list[list[float]]:
    """Embed a list of strings in one round-trip."""
    res = _call_with_retry(texts, task_type)
    return [_l2_normalize(list(e.values)) for e in res.embeddings]
