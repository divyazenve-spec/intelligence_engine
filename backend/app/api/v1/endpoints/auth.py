"""Hardened HS256 JWT Authentication for Zenve ZIE Executive Control Center.

Security controls implemented:
- HS256 JWT with explicit algorithm enforcement (prevents alg confusion).
- Validates signature, exp, iss, aud, sub, and token type.
- 256-bit random JWT secret read from JWT_SECRET env var (ephemeral in dev only;
  refuses to run without JWT_SECRET when ENV=production).
- Short-lived access tokens (default 60 min) with jti revocation on logout.
- Sliding-window login rate limiter (5 failed attempts per 15 min per IP).
- Constant-time credential comparison (hmac.compare_digest).
- Never logs passwords, secrets, or raw JWT tokens.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from collections import defaultdict, deque
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter()

_ENV = (os.getenv("ENV") or settings.env or "development").strip().lower()
_JWT_SECRET = os.getenv("JWT_SECRET") or settings.jwt_secret or ""
if not _JWT_SECRET:
    if _ENV == "production":
        raise RuntimeError("JWT_SECRET environment variable must be set in production.")
    # Ephemeral 256-bit secret for local development only (never hardcoded)
    _JWT_SECRET = secrets.token_urlsafe(32)

JWT_ISSUER = os.getenv("JWT_ISSUER", "zenve-intelligence-engine")
JWT_AUDIENCE = os.getenv("JWT_AUDIENCE", "zenve-bi-admin")
ACCESS_TOKEN_TTL_SECONDS = int(os.getenv("ACCESS_TOKEN_TTL_SECONDS", "3600"))

_ADMIN_EMAIL = (os.getenv("ADMIN_EMAIL") or settings.admin_email or "").strip().lower()
_ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD") or settings.admin_password or ""

# Revoked token JTIs (in-memory; use Redis for multi-worker production)
_REVOKED_JTIS: set[str] = set()

# Login rate limit: max 5 failed attempts per 15 min per IP
_MAX_FAILURES = 5
_WINDOW_SECONDS = 900
_FAILED_ATTEMPTS: dict[str, deque[float]] = defaultdict(deque)


class LoginRequest(BaseModel):
    email: str
    password: str
    remember: bool = True


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


def create_access_token(subject: str, role: str = "admin") -> tuple[str, int]:
    now = int(time.time())
    exp = now + ACCESS_TOKEN_TTL_SECONDS
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": subject,
        "role": role,
        "type": "access",
        "iss": JWT_ISSUER,
        "aud": JWT_AUDIENCE,
        "iat": now,
        "exp": exp,
        "jti": secrets.token_hex(16),
    }
    h = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    p = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{h}.{p}".encode("ascii")
    sig = hmac.new(_JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{h}.{p}.{_b64url_encode(sig)}", ACCESS_TOKEN_TTL_SECONDS


def verify_access_token(token: str) -> dict:
    parts = token.split(".")
    if len(parts) != 3:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Malformed token.")
    h_b64, p_b64, sig_b64 = parts

    try:
        header = json.loads(_b64url_decode(h_b64))
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token header.")

    if header.get("alg") != "HS256" or header.get("typ") != "JWT":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unsupported token algorithm.")

    signing_input = f"{h_b64}.{p_b64}".encode("ascii")
    expected_sig = hmac.new(_JWT_SECRET.encode("utf-8"), signing_input, hashlib.sha256).digest()
    try:
        actual_sig = _b64url_decode(sig_b64)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token signature.")

    if not hmac.compare_digest(actual_sig, expected_sig):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token signature.")

    try:
        payload = json.loads(_b64url_decode(p_b64))
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload.")

    now = int(time.time())
    if payload.get("exp", 0) <= now:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has expired.")
    if payload.get("iss") != JWT_ISSUER or payload.get("aud") != JWT_AUDIENCE:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token claims.")
    if payload.get("type") != "access" or not payload.get("sub"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type.")
    if payload.get("jti") in _REVOKED_JTIS:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has been revoked.")

    return payload


def _check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    q = _FAILED_ATTEMPTS[client_ip]
    while q and now - q[0] > _WINDOW_SECONDS:
        q.popleft()
    if len(q) >= _MAX_FAILURES:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please try again later.",
        )


def _record_failure(client_ip: str) -> None:
    _FAILED_ATTEMPTS[client_ip].append(time.monotonic())


def _extract_bearer(authorization: Optional[str]) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token.")
    return authorization.split(" ", 1)[1].strip()


def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    """Reusable FastAPI dependency to enforce JWT authentication on routes."""
    token = _extract_bearer(authorization)
    return verify_access_token(token)


@router.post("/login")
def login(payload: LoginRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    if not _ADMIN_EMAIL or not _ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    email_ok = hmac.compare_digest(payload.email.strip().lower(), _ADMIN_EMAIL)
    password_ok = hmac.compare_digest(payload.password, _ADMIN_PASSWORD)

    if not (email_ok and password_ok):
        _record_failure(client_ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    _FAILED_ATTEMPTS.pop(client_ip, None)
    token, expires_in = create_access_token(subject=_ADMIN_EMAIL, role="admin")
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": expires_in,
        "email": _ADMIN_EMAIL,
        "role": "admin",
    }


@router.post("/logout")
def logout(authorization: Optional[str] = Header(default=None)):
    token = _extract_bearer(authorization)
    payload = verify_access_token(token)
    jti = payload.get("jti")
    if jti:
        _REVOKED_JTIS.add(jti)
    return {"status": "logged_out"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return {
        "email": user.get("sub"),
        "role": user.get("role"),
        "exp": user.get("exp"),
    }
