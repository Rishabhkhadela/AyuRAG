from fastapi import APIRouter, HTTPException, status

from ..deps import CurrentUser
from ..schemas.prakriti import PrakritiData, PrakritiReq, PrakritiResp
from ..services import prakriti as prakriti_svc
from ..services.supabase_client import get_service_client

router = APIRouter(prefix="/user/prakriti", tags=["prakriti"])


@router.post("/determine", response_model=PrakritiResp)
async def determine(body: PrakritiReq, user: CurrentUser) -> PrakritiResp:
    if body.user_id != user["user_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "user_id mismatch")

    dosha, reasoning = prakriti_svc.score([a.model_dump() for a in body.answers])
    sb = get_service_client()
    new_profile_id: str | None = None

    # Optional health data — only include if explicitly provided. Defaults
    # on the DB side ensure old rows don't get clobbered with empty arrays.
    extras: dict = {}
    if body.vikriti is not None:
        extras["vikriti"] = body.vikriti
    if body.conditions is not None:
        extras["conditions"] = body.conditions

    if body.profile_id:
        # Updating an existing profile (main or sub)
        sb.table("profiles").update({"prakriti": dosha, **extras}).eq(
            "id", body.profile_id
        ).eq("user_id", body.user_id).execute()
    elif body.new_profile_name:
        # Creating a new sub-profile from the assessment
        ins = (
            sb.table("profiles")
            .insert({
                "user_id": body.user_id,
                "name": body.new_profile_name,
                "dob": body.dob,
                "gender": body.gender,
                "prakriti": dosha,
                "is_generic": False,
                "is_UserProfile": False,
                **extras,
            })
            .execute()
        )
        if ins.data:
            new_profile_id = ins.data[0].get("id")
    else:
        # Updating the main user_profiles row
        sb.table("user_profiles").upsert(
            {
                "user_id": body.user_id,
                "dob": body.dob,
                "gender": body.gender,
                "prakriti": dosha,
                **extras,
            },
            on_conflict="user_id",
        ).execute()

    return PrakritiResp(data=PrakritiData(prakriti=dosha, reasoning=reasoning, profile_id=new_profile_id))
