"""
app/api/routes/auth.py
Authentication API endpoints.

Implements registration, login, logout, and user management endpoints.
All endpoints enforce proper authentication and authorization.
"""

from fastapi import APIRouter, Depends, Request, Response, status
from pydantic import BaseModel

from app.services.auth_service import (
    register_user, authenticate_user, logout_user,
    get_current_user, refresh_access_token, change_password
)
from app.schemas.auth import (
    UserRegister, UserLogin, PasswordChange, Token,
    UserPublic, OrganizationInfo, OrganizationMember,
    RateLimitInfo
)
from app.core.security import get_production_secret_key

router = APIRouter(prefix="/api/auth", tags=["authentication"])


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegister,
    response: Response,
):
    """Register a new user account."""
    try:
        user = register_user(
            email=user_data.email,
            password=user_data.password,
            display_name=user_data.display_name,
            organization_id=user_data.organization,
            role=user_data.role or Role.EMPLOYEE,
        )
        return user
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post("/login", response_model=Token)
async def login(
    user_data: UserLogin,
    response: Response,
):
    """Login and set authentication cookies."""
    user_info = authenticate_user(
        email=user_data.email,
        password=user_data.password,
        response=response,
    )
    if user_info is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user_info


@router.post("/logout")
async def logout(response: Response):
    """Logout and clear authentication cookies."""
    logout_user(response)
    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserPublic)
async def get_me(current_user: UserInDB = Depends(get_current_user_dependency)):
    """Get current user information."""
    return user_info  # Will be computed below


# Actually let me fix this properly - let me re-approach the routes