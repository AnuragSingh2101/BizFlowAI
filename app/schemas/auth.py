"""
app/schemas/auth.py
Authentication schemas for request/response validation.

Defines Pydantic models for authentication, registration, and user management.
All schemas validate input/output without exposing sensitive data.
"""

from typing import Optional, List
from pydantic import BaseModel, Field, validator


# ------------------------------------------------------------------
# Registration schema
# ------------------------------------------------------------------
class UserRegister(BaseModel):
    """Schema for user registration."""
    email: str = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="User password")
    display_name: str = Field(..., max=120, description="Display name")
    organization: Optional[str] = Field(None, max=100, description="Organization name")
    role: Optional[str] = Field(None, description="Role assignment (admin/manager/employee)")

    @validator("email")
    def normalize_email(cls, v: str) -> str:
        """Normalize email: lowercase, strip whitespace."""
        return v.strip().lower()

    @validator("password")
    def validate_password_strength(cls, v: str) -> str:
        """Validate password meets minimum requirements."""
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        has_upper = any(c.isupper() for c in v)
        has_lower = any(c.islower() for c in v)
        has_digit = any(c.isdigit() for c in v)
        has_special = any(not c.isalnum() for c in v)
        if not (has_upper and has_lower and has_digit and has_special):
            raise ValueError(
                "Password must contain uppercase, lowercase, digit, and special character"
            )
        return v


# ------------------------------------------------------------------
# Login schema
# ------------------------------------------------------------------
class UserLogin(BaseModel):
    """Schema for user login."""
    email: str = Field(..., description="User email address")
    password: str = Field(..., description="User password")

    @validator("email")
    def normalize_email(cls, v: str) -> str:
        """Normalize email: lowercase, strip whitespace."""
        return v.strip().lower()


# ------------------------------------------------------------------
# Password change schema
# ------------------------------------------------------------------
class PasswordChange(BaseModel):
    """Schema for password change request."""
    current_password: str = Field(..., min_length=8, description="Current password")
    new_password: str = Field(..., min_length=8, description="New password")

    @validator("new_password")
    def validate_new_password(cls, v: str) -> str:
        """Validate new password meets requirements."""
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        has_upper = any(c.isupper() for c in v)
        has_lower = any(c.islower() for c in v)
        has_digit = any(c.isdigit() for c in v)
        has_special = any(not c.isalnum() for c in v)
        if not (has_upper and has_lower and has_digit and has_special):
            raise ValueError(
                "Password must contain uppercase, lowercase, digit, and special character"
            )
        return v


# ------------------------------------------------------------------
# Token payload schemas
# ------------------------------------------------------------------
class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Schema for decoded token data."""
    user_id: Optional[str] = None
    org_id: Optional[str] = None
    exp: Optional[float] = None


# ------------------------------------------------------------------
# User schema (partial - without password hash)
# ------------------------------------------------------------------
class UserPublic(BaseModel):
    """Schema for public user info (no password hash)."""
    id: str
    email: str
    display_name: str
    role: str
    organization_id: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ------------------------------------------------------------------
# Organization schemas
# ------------------------------------------------------------------
class OrganizationInfo(BaseModel):
    """Schema for organization information."""
    id: str
    name: str
    created_at: datetime

    class Config:
        from_attributes = True


class OrganizationMember(BaseModel):
    """Schema for organization member info."""
    user_id: str
    email: str
    display_name: str
    role: str
    joined_at: datetime

    class Config:
        from_attributes = True


# ------------------------------------------------------------------
# Rate limit schema
# ------------------------------------------------------------------
class RateLimitInfo(BaseModel):
    """Schema for rate limit information in API responses."""
    limit: int
    remaining: int
    reset: datetime
    retry_after: Optional[int] = None