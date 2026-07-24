"""
JWT creation / verification and password hashing.
Single source of truth for all auth crypto — import from here, not auth_utils.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from backend.core.config import get_settings

_settings = get_settings()

_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ── Passwords ──────────────────────────────────────────────────────────────

def hash_password(plain: str) -> str:
    return _pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    return _pwd_context.verify(plain, hashed)


# ── Tokens ─────────────────────────────────────────────────────────────────

def create_access_token(
    subject: str | int,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    Create a signed JWT.

    Args:
        subject: Typically the user's ``id`` (stored as ``sub`` claim).
        expires_delta: Override the default expiry from settings.

    Returns:
        Encoded JWT string.
    """
    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=_settings.access_token_expire_minutes)
    )
    payload = {"sub": str(subject), "exp": expire, "iat": datetime.now(timezone.utc)}
    return jwt.encode(payload, _settings.secret_key, algorithm=_settings.algorithm)


def decode_access_token(token: str) -> Optional[dict]:
    """
    Decode and verify a JWT.

    Returns:
        The decoded payload dict, or ``None`` if the token is invalid / expired.
    """
    try:
        return jwt.decode(
            token,
            _settings.secret_key,
            algorithms=[_settings.algorithm],
        )
    except JWTError:
        return None


def extract_subject(token: str) -> Optional[str]:
    """Return the ``sub`` claim from a valid token, or ``None``."""
    payload = decode_access_token(token)
    return payload.get("sub") if payload else None
