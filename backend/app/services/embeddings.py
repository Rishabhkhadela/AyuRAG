from google import genai
from google.genai import types

from ..config import get_settings

EMBED_MODEL = "text-embedding-004"  # 768 dims, free tier, multilingual
EMBED_DIM = 768


def _client() -> genai.Client:
    return genai.Client(api_key=get_settings().GOOGLE_API_KEY)


def embed_one(text: str, task_type: str = "RETRIEVAL_QUERY") -> list[float]:
    """Embed a single string. Use RETRIEVAL_QUERY for user queries,
    RETRIEVAL_DOCUMENT for stored chunks."""
    res = _client().models.embed_content(
        model=EMBED_MODEL,
        contents=text,
        config=types.EmbedContentConfig(task_type=task_type),
    )
    return list(res.embeddings[0].values)


def embed_batch(texts: list[str], task_type: str = "RETRIEVAL_DOCUMENT") -> list[list[float]]:
    """Embed a list of strings in one round-trip. Google supports up to 100
    contents per request and ~2048 tokens per item."""
    res = _client().models.embed_content(
        model=EMBED_MODEL,
        contents=texts,
        config=types.EmbedContentConfig(task_type=task_type),
    )
    return [list(e.values) for e in res.embeddings]
