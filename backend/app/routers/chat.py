import asyncio
import json
from collections.abc import AsyncIterator
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse

from ..deps import CurrentUser
from ..schemas.chat import QueryReq
from ..services import gemini, retrieval
from ..services.supabase_client import get_service_client

router = APIRouter(tags=["chat"])


def _sse(event_type: str, data) -> str:
    return f"data: {json.dumps({'type': event_type, 'data': data}, ensure_ascii=False)}\n"


def _load_history(conversation_id: str) -> list[dict]:
    sb = get_service_client()
    res = (
        sb.table("messages")
        .select("role,answer,created_at")
        .eq("conversation_id", conversation_id)
        .order("created_at", desc=False)
        .execute()
    )
    return res.data or []


def _load_prakriti(user_id: str, profile_id: str | None) -> str | None:
    sb = get_service_client()
    if profile_id:
        res = sb.table("profiles").select("prakriti").eq("id", profile_id).limit(1).execute()
        if res.data:
            return res.data[0].get("prakriti")
    res = sb.table("user_profiles").select("prakriti").eq("user_id", user_id).limit(1).execute()
    if res.data:
        return res.data[0].get("prakriti")
    return None


def _load_health_context(user_id: str, profile_id: str | None) -> tuple[list[str], list[str]]:
    """Returns (vikriti, conditions) for the active profile, falling back to
    the main user_profiles row."""
    sb = get_service_client()
    if profile_id:
        res = (
            sb.table("profiles")
            .select("vikriti,conditions")
            .eq("id", profile_id)
            .limit(1)
            .execute()
        )
        if res.data:
            row = res.data[0]
            return (row.get("vikriti") or [], row.get("conditions") or [])
    res = (
        sb.table("user_profiles")
        .select("vikriti,conditions")
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )
    if res.data:
        row = res.data[0]
        return (row.get("vikriti") or [], row.get("conditions") or [])
    return ([], [])


def _conversation_exists(conversation_id: str, user_id: str) -> bool:
    sb = get_service_client()
    res = (
        sb.table("conversations")
        .select("id,title")
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )
    return bool(res.data)


def _conversation_title(conversation_id: str) -> str | None:
    sb = get_service_client()
    res = sb.table("conversations").select("title").eq("id", conversation_id).limit(1).execute()
    if not res.data:
        return None
    return res.data[0].get("title")


def _insert_message(row: dict) -> None:
    sb = get_service_client()
    sb.table("messages").insert(row).execute()


def _update_title_if_blank(conversation_id: str, title: str) -> None:
    sb = get_service_client()
    sb.table("conversations").update({"title": title, "updated_at": datetime.now(timezone.utc).isoformat()}).eq(
        "id", conversation_id
    ).execute()


@router.post("/query")
async def query(body: QueryReq, user: CurrentUser):
    if body.user_id != user["user_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "user_id mismatch")
    if not _conversation_exists(body.conversation_id, body.user_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "conversation not found")

    history = _load_history(body.conversation_id)
    prakriti = _load_prakriti(body.user_id, body.profile_id)
    vikriti, conditions = _load_health_context(body.user_id, body.profile_id)
    sources = retrieval.search(body.question, k=5)
    prompt = gemini.build_user_prompt(
        question=body.question,
        age=body.age,
        gender=body.gender,
        prakriti=prakriti,
        vikriti=vikriti,
        conditions=conditions,
        history=history,
        sources=sources,
    )

    is_first_turn = len(history) == 0
    now_iso = datetime.now(timezone.utc).isoformat()

    # Persist the user message before streaming
    _insert_message({
        "conversation_id": body.conversation_id,
        "role": "user",
        "answer": body.question,
        "detected_language": body.language,
        "created_at": now_iso,
    })

    async def event_stream() -> AsyncIterator[str]:
        collected: list[str] = []
        try:
            async for chunk in gemini.stream_answer(prompt):
                collected.append(chunk)
                yield _sse("chunk", chunk)
                # cooperative yield so the client receives bytes promptly
                await asyncio.sleep(0)

            full_answer = "".join(collected).strip() or "(no response)"

            # Title only on first turn, else keep existing
            existing_title = _conversation_title(body.conversation_id)
            title = existing_title
            if is_first_turn and not existing_title:
                title = await gemini.generate_title(body.question, full_answer)
                _update_title_if_blank(body.conversation_id, title)

            dynamic_questions = await gemini.generate_followups(body.question, full_answer)

            final = {
                "answer": full_answer,
                "sources": [
                    {
                        "id": s.get("id"),
                        "source": s.get("source"),
                        "page": s.get("page"),
                        "snippet": (s.get("content") or "")[:300],
                        "similarity": round(float(s.get("similarity") or 0), 4),
                    }
                    for s in sources
                ],
                "dynamic_questions": dynamic_questions,
                "agent_state": {},
                "detected_language": body.language,
                "needs_followup": bool(dynamic_questions),
                "title": title,
            }

            _insert_message({
                "conversation_id": body.conversation_id,
                "role": "assistant",
                "answer": full_answer,
                "sources": final["sources"],
                "dynamic_questions": final["dynamic_questions"],
                "agent_state": final["agent_state"],
                "detected_language": final["detected_language"],
                "needs_followup": final["needs_followup"],
                "title": title,
                "created_at": datetime.now(timezone.utc).isoformat(),
            })

            yield _sse("final_data", final)
        except Exception as e:
            yield _sse("error", {"message": str(e)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
