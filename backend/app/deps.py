from functools import lru_cache
from typing import Annotated

import httpx
from fastapi import Depends, Header, HTTPException, status
from jose import JWTError, jwt

from .config import get_settings


@lru_cache(maxsize=1)
def _jwks() -> dict:
    s = get_settings()
    url = f"{s.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
    with httpx.Client(timeout=5.0) as client:
        r = client.get(url)
        r.raise_for_status()
        return r.json()


def _key_for(kid: str | None) -> dict | None:
    keys = _jwks().get("keys", [])
    if kid:
        for k in keys:
            if k.get("kid") == kid:
                return k
    return keys[0] if keys else None


def _decode(token: str) -> dict:
    s = get_settings()

    try:
        header = jwt.get_unverified_header(token)
    except JWTError as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token header: {e}")

    alg = header.get("alg")
    kid = header.get("kid")

    if alg in ("ES256", "RS256", "EdDSA"):
        key = _key_for(kid)
        if key is None:
            _jwks.cache_clear()
            key = _key_for(kid)
        if key is None:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Signing key not found in JWKS")
        try:
            return jwt.decode(token, key, algorithms=[alg], audience="authenticated")
        except JWTError as e:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {e}")

    if alg == "HS256":
        if not s.SUPABASE_JWT_SECRET:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "HS256 secret not configured")
        try:
            return jwt.decode(
                token,
                s.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
            )
        except JWTError as e:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {e}")

    raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Unsupported JWT alg: {alg}")


async def current_user(authorization: Annotated[str | None, Header()] = None) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing bearer token")
    payload = _decode(authorization[7:])
    return {
        "user_id": payload["sub"],
        "email": payload.get("email"),
        "raw": payload,
    }


CurrentUser = Annotated[dict, Depends(current_user)]
