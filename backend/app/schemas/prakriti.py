from pydantic import BaseModel


class Answer(BaseModel):
    topic: str
    question: str
    answer: str


class PrakritiReq(BaseModel):
    user_id: str
    profile_id: str | None = None
    gender: str | None = None
    dob: str | None = None
    new_profile_name: str | None = None
    answers: list[Answer]
    vikriti: list[str] | None = None
    conditions: list[str] | None = None


class PrakritiData(BaseModel):
    prakriti: str
    reasoning: str
    profile_id: str | None = None


class PrakritiResp(BaseModel):
    data: PrakritiData
