from pydantic import BaseModel


class QueryReq(BaseModel):
    conversation_id: str
    user_id: str
    profile_id: str | None = None
    age: str | None = None
    gender: str | None = None
    language: str = "en"
    question: str
