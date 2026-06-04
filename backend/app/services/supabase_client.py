from functools import lru_cache

from supabase import Client, create_client

from ..config import get_settings


@lru_cache
def get_service_client() -> Client:
    """Service-role client. Bypasses RLS. Server-side ONLY."""
    s = get_settings()
    return create_client(s.SUPABASE_URL, s.SUPABASE_SERVICE_ROLE_KEY)


def get_user_client(access_token: str) -> Client:
    """Anon client carrying a user's JWT — used for reset-password where we
    want to act as that user via a recovery session."""
    s = get_settings()
    client = create_client(s.SUPABASE_URL, s.SUPABASE_ANON_KEY)
    client.postgrest.auth(access_token)
    client.auth.set_session(access_token, "")
    return client
