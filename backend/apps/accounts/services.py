"""Invite token hashing/generation and HttpOnly JWT cookie helpers."""
from __future__ import annotations

from datetime import timedelta
import hashlib
import secrets

from django.conf import settings
from django.utils import timezone
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import InviteToken, User


def hash_invite_token(raw_token: str) -> str:
    """Return SHA-256 hex digest of a raw invite token."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_invite_token(user: User, ttl_days: int = 7) -> tuple[InviteToken, str]:
    """
    Invalidate any prior unused invite tokens for `user` and create a fresh one.
    Returns (invite_obj, raw_token). Only the hash is stored in the DB.
    """
    now = timezone.now()
    InviteToken.objects.filter(user=user, used_at__isnull=True).update(used_at=now)
    raw_token = secrets.token_urlsafe(32)
    invite = InviteToken.objects.create(
        user=user,
        token_hash=hash_invite_token(raw_token),
        expires_at=now + timedelta(days=ttl_days),
    )
    return invite, raw_token


def build_invite_url(raw_token: str) -> str:
    """Build the frontend activation URL for an invite token."""
    base = settings.FRONTEND_URL.rstrip("/")
    return f"{base}/activate?token={raw_token}"


def _cookie_common_kwargs() -> dict:
    jwt_cfg = settings.SIMPLE_JWT
    return {
        "httponly": bool(jwt_cfg.get("JWT_COOKIE_HTTP_ONLY", True)),
        "samesite": jwt_cfg.get("JWT_COOKIE_SAMESITE", "Lax"),
        "secure": bool(jwt_cfg.get("JWT_COOKIE_SECURE", False)),
        "path": "/",
    }


def set_jwt_cookies_from_refresh(response: Response, refresh: RefreshToken) -> Response:
    """Attach HttpOnly access and refresh JWT cookies from an existing RefreshToken."""
    jwt_cfg = settings.SIMPLE_JWT
    access_name = jwt_cfg.get("JWT_COOKIE_ACCESS", "st_access")
    refresh_name = jwt_cfg.get("JWT_COOKIE_REFRESH", "st_refresh")
    access_max_age = int(jwt_cfg["ACCESS_TOKEN_LIFETIME"].total_seconds())
    refresh_max_age = int(jwt_cfg["REFRESH_TOKEN_LIFETIME"].total_seconds())
    common = _cookie_common_kwargs()

    response.set_cookie(
        key=access_name,
        value=str(refresh.access_token),
        max_age=access_max_age,
        **common,
    )
    response.set_cookie(
        key=refresh_name,
        value=str(refresh),
        max_age=refresh_max_age,
        **common,
    )
    return response


def set_jwt_cookies(response: Response, user: User) -> Response:
    """Issue a new RefreshToken pair for `user` and attach HttpOnly cookies."""
    refresh = RefreshToken.for_user(user)
    return set_jwt_cookies_from_refresh(response, refresh)


def clear_jwt_cookies(response: Response) -> Response:
    """Remove both JWT cookies from the response."""
    jwt_cfg = settings.SIMPLE_JWT
    samesite = jwt_cfg.get("JWT_COOKIE_SAMESITE", "Lax")
    response.delete_cookie(
        key=jwt_cfg.get("JWT_COOKIE_ACCESS", "st_access"),
        path="/",
        samesite=samesite,
    )
    response.delete_cookie(
        key=jwt_cfg.get("JWT_COOKIE_REFRESH", "st_refresh"),
        path="/",
        samesite=samesite,
    )
    return response
