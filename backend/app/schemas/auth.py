from pydantic import BaseModel, EmailStr


class ForgotPasswordReq(BaseModel):
    email: EmailStr


class VerifyOtpReq(BaseModel):
    email: EmailStr
    otp: str


class ResetPasswordReq(BaseModel):
    access_token: str
    new_password: str


class ChangePasswordReq(BaseModel):
    access_token: str
    email: EmailStr
    old_password: str
    new_password: str


class StatusResp(BaseModel):
    status_code: int = 200
    status_message: str = "ok"
    data: dict | None = None
