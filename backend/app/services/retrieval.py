from . import embeddings
from .supabase_client import get_service_client


def search(query: str, k: int = 5, threshold: float = 0.25) -> list[dict]:
    """Returns top-k chunks for the query, each with similarity score.
    Returns [] silently if embedding fails (no API key, network blip, etc.)
    so the caller can degrade to no-RAG instead of 500-ing the chat."""
    try:
        q_vec = embeddings.embed_one(query, task_type="RETRIEVAL_QUERY")
    except Exception:
        return []

    sb = get_service_client()
    res = sb.rpc(
        "match_chunks",
        {
            "query_embedding": q_vec,
            "match_count": k,
            "similarity_threshold": threshold,
        },
    ).execute()
    return res.data or []
