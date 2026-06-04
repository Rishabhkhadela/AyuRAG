from fastapi import APIRouter, HTTPException, status

from ..config import get_settings
from ..schemas.auth import (
    ChangePasswordReq,
    ForgotPasswordReq,
    ResetPasswordReq,
    StatusResp,
    VerifyOtpReq,
)
from ..services.supabase_client import get_service_client, get_user_client

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/forgot-password", response_model=StatusResp)
async def forgot_password(body: ForgotPasswordReq) -> StatusResp:
    """Triggers Supabase to email the user a 6-digit OTP (recovery flow).
    Configure email templates in Supabase Dashboard → Auth → Email Templates →
    "Reset Password" to include `{{ .Token }}` so the OTP code is visible."""
    sb = get_service_client()
    try:
        sb.auth.reset_password_for_email(
            body.email,
            {"redirect_to": get_settings().OTP_REDIRECT_URL},
        )
    except Exception as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))
    return StatusResp(status_code=200, status_message="OTP sent to email")


@router.post("/verify-otp", response_model=StatusResp)
async def verify_otp(body: VerifyOtpReq) -> StatusResp:
    """Exchanges the 6-digit recovery OTP for a Supabase session.
    Returns the session's `access_token` for use with /reset-password."""
    sb = get_service_client()
    try:
        res = sb.auth.verify_otp({"email": body.email, "token": body.otp, "type": "recovery"})
    except Exception as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"OTP verification failed: {e}")

    session = getattr(res, "session", None)
    if not session or not getattr(session, "access_token", None):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "OTP invalid or expired")

    return StatusResp(
        status_code=200,
        status_message="OTP verified",
        data={"access_token": session.access_token},
    )


@router.post("/reset-password", response_model=StatusResp)
async def reset_password(body: ResetPasswordReq) -> StatusResp:
    """Updates the password using the recovery session token from /verify-otp."""
    try:
        client = get_user_client(body.access_token)
        client.auth.update_user({"password": body.new_password})
    except Exception as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Password reset failed: {e}")
    return StatusResp(status_code=200, status_message="Password reset successful")


@router.post("/change-password", response_model=StatusResp)
async def change_password(body: ChangePasswordReq) -> StatusResp:
    """Re-authenticates with the old password, then updates via admin API."""
    sb = get_service_client()
    try:
        login = sb.auth.sign_in_with_password({"email": body.email, "password": body.old_password})
    except Exception as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Old password is incorrect: {e}")

    user = getattr(login, "user", None)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Old password is incorrect")

    try:
        sb.auth.admin.update_user_by_id(user.id, {"password": body.new_password})
    except Exception as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Password update failed: {e}")
    return StatusResp(status_code=200, status_message="Password changed")
