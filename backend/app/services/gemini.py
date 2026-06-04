from collections.abc import AsyncIterator

from google import genai
from google.genai import types

from ..config import get_settings

SYSTEM_PROMPT = """You are AyuRAG, a multilingual Ayurvedic and Homeopathic assistant.
- Ground your answers in classical Ayurvedic principles (doshas: Vata, Pitta, Kapha).
- Respect the user's age, gender, and prakriti context if provided.
- Always recommend consulting a qualified practitioner for diagnosis.
- Keep answers structured: brief overview, then bullet recommendations.
- Reply in the same language as the user's question (English, Hindi, Gujarati, or Hinglish).
"""

CANNED_REPLY = (
    "I'm AyuRAG. The backend doesn't have a GOOGLE_API_KEY configured yet, "
    "so I can't generate a real response. Add `GOOGLE_API_KEY` to `backend/.env` "
    "and restart the server to enable Gemini-powered answers."
)


def _has_key() -> bool:
    return bool(get_settings().GOOGLE_API_KEY)


def _client() -> genai.Client:
    return genai.Client(api_key=get_settings().GOOGLE_API_KEY)


def build_user_prompt(
    question: str,
    age: str | None,
    gender: str | None,
    prakriti: str | None,
    history: list[dict],
    sources: list[dict] | None = None,
    vikriti: list[str] | None = None,
    conditions: list[str] | None = None,
) -> str:
    ctx_lines = []
    if age:
        ctx_lines.append(f"Age: {age}")
    if gender:
        ctx_lines.append(f"Gender: {gender}")
    if prakriti:
        ctx_lines.append(f"Prakriti (constitution): {prakriti}")
    if vikriti:
        ctx_lines.append(f"Current concerns (vikriti): {', '.join(vikriti)}")
    if conditions:
        ctx_lines.append(
            f"Diagnosed conditions: {', '.join(conditions)} "
            f"(IMPORTANT: account for these when suggesting herbs, foods, or practices; "
            f"flag any contraindications)."
        )
    ctx = "\n".join(ctx_lines) or "No profile context provided."

    hist_lines = []
    for m in history[-6:]:
        role = "User" if m.get("role") == "user" else "Assistant"
        hist_lines.append(f"{role}: {m.get('answer', '')}")
    hist = "\n".join(hist_lines) if hist_lines else "(no prior messages)"

    sources_block = ""
    if sources:
        parts = ["Retrieved excerpts from Ayurvedic source documents:"]
        for i, s in enumerate(sources, 1):
            page = s.get("page")
            tag = f"{s.get('source', 'unknown')}" + (f", p.{page}" if page else "")
            parts.append(f"\n[{i}] ({tag})\n{s.get('content', '').strip()}")
        parts.append(
            "\nUse the excerpts above when relevant and cite them inline as [1], [2], etc. "
            "If the excerpts don't cover the question, answer from general Ayurvedic knowledge "
            "and do not fabricate citations."
        )
        sources_block = "\n".join(parts) + "\n\n"

    return (
        f"{sources_block}"
        f"User profile:\n{ctx}\n\n"
        f"Recent conversation:\n{hist}\n\n"
        f"Current question:\n{question}"
    )


async def stream_answer(prompt: str) -> AsyncIterator[str]:
    """Yields chunks of text. Falls back to a canned reply if no API key."""
    if not _has_key():
        for word in CANNED_REPLY.split():
            yield word + " "
        return

    client = _client()
    model = get_settings().GEMINI_MODEL
    cfg = types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT)
    stream = await client.aio.models.generate_content_stream(
        model=model, contents=prompt, config=cfg
    )
    async for event in stream:
        if event.text:
            yield event.text


async def generate_title(question: str, answer: str) -> str:
    """One-shot, non-streaming, short title for the conversation."""
    if not _has_key():
        return question[:40].strip() or "New chat"
    client = _client()
    prompt = (
        "Generate a concise 3-6 word title for this medical chat. "
        "No quotes, no trailing punctuation. Reply with the title only.\n\n"
        f"Question: {question}\n\nAnswer (truncated): {answer[:400]}"
    )
    res = await client.aio.models.generate_content(
        model=get_settings().GEMINI_MODEL, contents=prompt
    )
    return (res.text or "New chat").strip().strip('"').strip("'")[:80]


async def generate_followups(question: str, answer: str) -> list[str]:
    """Up to 3 follow-up questions the user might ask next."""
    if not _has_key():
        return []
    client = _client()
    prompt = (
        "Given this medical Q&A, suggest 3 short follow-up questions the patient "
        "might ask next. One per line, no numbering, no quotes, no extra text.\n\n"
        f"Q: {question}\nA: {answer[:600]}"
    )
    res = await client.aio.models.generate_content(
        model=get_settings().GEMINI_MODEL, contents=prompt
    )
    raw = (res.text or "").strip().splitlines()
    out = [line.strip("-• ").strip() for line in raw if line.strip()]
    return out[:3]
