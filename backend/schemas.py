from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ── Auth ───────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email:     str = Field(..., description="Valid e-mail address")
    username:  str = Field(..., min_length=3, max_length=50)
    full_name: Optional[str] = None
    password:  str = Field(..., min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id:         int
    email:      str
    username:   str
    full_name:  Optional[str]
    is_active:  bool
    role:       str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserOut


class TokenPayload(BaseModel):
    """Shape of the decoded JWT payload."""
    sub: str
    exp: int
    iat: int
