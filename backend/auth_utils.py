# Deprecated — all JWT and password utilities have moved to backend/core/security.py
# This file is kept only to avoid breaking any cached imports during transition.
from backend.core.security import (  # noqa: F401
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token as decode_token,
    extract_subject,
)
