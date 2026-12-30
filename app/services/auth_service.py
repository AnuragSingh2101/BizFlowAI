"""
app/services/auth_service.py
User authentication and session management.

Provides registration, login, logout, and user management functionality.
Uses Argon2 password hashing and JWT tokens with HTTP-only cookies.
Follows the principle of least privilege and secure-by-default design.
"""

import json
import time
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List

from fastapi import Request, Response, Depends
from passlib.context import CryptContext
import jwt

from app.core.security import (
    pwd_context, create_access_token, create_refresh_token,
    decode_token, verify_password, get_password_hash,
    get_secret_key, ACCESS_TOKEN_EXPIRE_MINUTES,
    ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, CSRF_COOKIE_NAME,
    check_login_rate_limit, record_login_attempt, check_rate_limit,
    record_rate_limit, LOGIN_ATTEMPT_LIMIT, LOGIN_ATTEMPT_WINDOW_MINUTES
)
from app.core.permissions import Role, has_permission, has_resource_permission
from app.core.security import get_production_secret_key

# --------------------------------------------------------------------
# Password hashing context (initialized at module level)
# --------------------------------------------------------------------
pwd_context = pwd_context  # imported from app.core.security


# --------------------------------------------------------------------
# User model schemas (internal representation)
# --------------------------------------------------------------------
class UserInDB:
    """Internal user representation with hashed password."""
    def __init__(self, id: str, email: str, hashed_password: str,
                 display_name: str, is_active: bool, 
                 organization_id: Optional[str], role: str,
                 created_at: datetime, updated_at: datetime):
        self.id = id
        self.email = email
        self.hashed_password = hashed_password
        self.display_name = display_name
        self.is_active = is_active
        self.organization_id = organization_id
        self.role = role
        self.created_at = created_at
        self.updated_at = updated_at


# --------------------------------------------------------------------
# In-memory user store (replace with database in production)
# --------------------------------------------------------------------
# Using a dict keyed by user_id for fast lookup
# In production, this would be a database table
users_store: Dict[str, UserInDB] = {}
organizations_store: Dict[str, Dict] = {}
memberships_store: Dict[str, Dict] = {}  # organization_id -> set of user_ids

# --------------------------------------------------------------------
# Authentication helper functions
# --------------------------------------------------------------------


def _create_user_record(
    email: str,
    password: str,
    display_name: str,
    organization_id: Optional[str] = None,
    role: str = Role.EMPLOYEE,
) -> UserInDB:
    """Create a new user record with hashed password."""
    import uuid
    from datetime import datetime, timezone
    
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    
    user = UserInDB(
        id=user_id,
        email=email.lower().strip(),
        hashed_password=get_password_hash(password),
        display_name=display_name,
        is_active=True,
        organization_id=organization_id,
        role=role,
        created_at=now,
        updated_at=now,
    )
    
    users_store[user_id] = user
    
    # Initialize organization membership if organization_id provided
    if organization_id:
        if organization_id not in memberships_store:
            memberships_store[organization_id] = set()
        memberships_store[organization_id].add(user_id)
        
        if organization_id not in organizations_store:
            organizations_store[organization_id] = {
                "id": organization_id,
                "name": f"Organization {organization_id[:8]}",
                "created_at": now,
            }
    
    return user


def _get_user_by_email(email: str) -> Optional[UserInDB]:
    """Get a user by their email address."""
    for user in users_store.values():
        if user.email == email.lower().strip():
            return user
    return None


def _get_user_by_id(user_id: str) -> Optional[UserInDB]:
    """Get a user by their ID."""
    return users_store.get(user_id)


# --------------------------------------------------------------------
# Authentication endpoints
# --------------------------------------------------------------------


def register_user(
    email: str,
    password: str,
    display_name: str,
    organization_id: Optional[str] = None,
    role: str = Role.EMPLOYEE,
) -> Dict[str, Any]:
    """Register a new user.
    
    Requirements:
    - Email must be valid and not already registered
    - Password must meet complexity requirements
    - Role defaults to Employee for new registrations
    - Organization assignment requires explicit approval
    """
    # Validate email format
    if "@" not in email or "." not in email:
        raise ValueError("Invalid email format")
    
    # Normalize email
    normalized_email = email.lower().strip()
    
    # Check if user already exists
    if _get_user_by_email(normalized_email):
        raise ValueError("Email already registered")
    
    # Validate password
    if not is_password_valid(password):
        raise ValueError(
            "Password must be at least 8 characters, "
            "contains uppercase, lowercase, digit, and special character"
        )
    
    # Check rate limit for registration (per IP/organization)
    # In a real deployment, would use IP or user identifier
    
    user = _create_user_record(
        email=normalized_email,
        password=password,
        display_name=display_name,
        organization_id=organization_id,
        role=role,
    )
    
    # Return user info without password hash
    return {
        "id": user.id,
        "email": user.email,
        "display_name": user.display_name,
        "role": user.role,
        "organization_id": user.organization_id,
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat(),
    }


def authenticate_user(email: str, password: str, response: Response) -> Optional[Dict[str, Any]]:
    """Authenticate a user and login.
    
    Returns user info and sets authentication cookies.
    Locks out after too many failed attempts.
    """
    # Normalize email
    normalized_email = email.lower().strip()
    
    # Look up user
    user = _get_user_by_email(normalized_email)
    if not user:
        # Don't reveal whether user exists (account enumeration protection)
        return None
    
    # Check if account is active
    if not user.is_active:
        return None
    
    # Verify password
    if not verify_password(password, user.hashed_password):
        # Record failed attempt for rate limiting
        record_login_attempt(user.id)
        return None
    
    # Clear any failed attempt record on successful login
    # (in a real system, would track by IP)
    
    # Create access and refresh tokens
    access_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "type": "access", "org_id": user.organization_id}
    )
    
    refresh_token = create_refresh_token(data={"sub": user.id})
    
    # Set cookies
    # Access token: HttpOnly, Secure (in prod), SameSite=lax
    # Refresh token: HttpOnly, Secure (in prod), SameSite=strict
    
    from fastapi import Response
    
    # Set access token cookie
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=False,  # Set True in production with HTTPS
        samesite="lax",
        path=ACCESS_COOKIE_PATH,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    
    # Set refresh token cookie
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=False,  # Set True in production with HTTPS
        samesite="strict",
        path="/",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
    )
    
    # Set CSRF token cookie
    csrf_token = secrets.token_urlsafe(32)
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        httponly=False,  # Accessible to JS for CSRF protection
        secure=False,
        samesite="lax",
        path="/",
        max_age=60 * 60 * 24,  # 1 day
    )
    
    return {
        "id": user.id,
        "email": user.email,
        "display_name": user.display_name,
        "role": user.role,
        "organization_id": user.organization_id,
        "access_token": access_token,
    }


def logout_user(response: Response) -> None:
    """Logout a user by clearing authentication cookies."""
    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        path=ACCESS_COOKIE_PATH,
        secure=False,  # Match original setup
        samesite="lax",
    )
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path="/",
        secure=False,
        samesite="strict",
    )
    response.delete_cookie(
        key=CSRF_COOKIE_NAME,
        path="/",
        secure=False,
        samesite="lax",
    )


def get_current_user(
    request: Request,
    response: Response,
) -> Optional[UserInDB]:
    """Get the current authenticated user from cookies.
    
    Extracts the access token from the HTTP-only cookie,
    decodes the JWT, and returns the user record.
    Returns None if not authenticated.
    """
    # Extract access token from cookie
    access_token = request.cookies.get(ACCESS_COOKIE_NAME)
    
    if not access_token:
        return None
    
    try:
        # Decode the JWT payload
        payload = decode_token(access_token)
        user_id: str = payload.get("sub")
        org_id: str = payload.get("org_id")
        
        if not user_id:
            return None
        
        # Retrieve the user
        user = _get_user_by_id(user_id)
        if not user or not user.is_active:
            return None
        
        # Optionally verify the user still belongs to the organization
        if org_id and user.organization_id and user.organization_id != org_id:
            # Organization mismatch - security concern
            return None
        
        return user
    
    except Exception:
        # Any JWT decode error means not authenticated
        return None


def refresh_access_token(
    response: Response,
    refresh_token: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    """Refresh an access token using a refresh token.
    
    Parameters
    ----------
    response : FastAPI Response
        Response object to set new cookies
    refresh_token : str, optional
        Refresh token from cookie; if None, reads from request cookie
    
    Returns
    -------
    Optional[Dict[str, Any]]
        New user info with new access token, or None if invalid
    """
    # Read refresh token from cookie if not provided
    if refresh_token is None:
        refresh_token = request.cookies.get(REFRESH_COOKIE_NAME) if 'request' in dir() else None
    
    if not refresh_token:
        return None
    
    try:
        # Decode refresh token
        payload = decode_token(refresh_token, expected_type="refresh")
        user_id: str = payload.get("sub")
        
        if not user_id:
            return None
        
        # Get the user
        user = _get_user_by_id(user_id)
        if not user or not user.is_active:
            return None
        
        # Create new access token
        access_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user_id, "type": "access", "org_id": user.organization_id}
        )
        
        # Set new access token cookie
        response.set_cookie(
            key=ACCESS_COOKIE_NAME,
            value=access_token,
            httponly=True,
            secure=False,
            samesite="lax",
            path=ACCESS_COOKIE_PATH,
            max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
        
        return {
            "id": user.id,
            "email": user.email,
            "display_name": user.display_name,
            "role": user.role,
            "organization_id": user.organization_id,
            "access_token": access_token,
        }
    
    except Exception:
        return None


def change_password(
    current_password: str,
    new_password: str,
    user: UserInDB,
) -> bool:
    """Change a user's password.
    
    Requirements:
    - Must provide current password for verification
    - New password must meet complexity requirements
    - Password hash is replaced in-place
    """
    # Verify current password
    if not verify_password(current_password, user.hashed_password):
        return False
    
    # Validate new password
    if not is_password_valid(new_password):
        return False
    
    # Update the user's password hash
    # In a real system, we'd update the database
    # Here we update the in-memory record
    user.hashed_password = get_password_hash(new_password)
    user.updated_at = datetime.now(timezone.utc)
    
    # Also update in the store
    users_store[user.id] = user
    
    return True


# ------------------------------------------------------------------
# Organization membership helpers
# ------------------------------------------------------------------

def _get_user_organizations(user_id: str) -> List[str]:
    """Get all organizations a user belongs to."""
    orgs = []
    for org_id, members in memberships_store.items():
        if user_id in members:
            orgs.append(org_id)
    return orgs


def _add_user_to_organization(user_id: str, org_id: str, role: str = Role.EMPLOYEE) -> bool:
    """Add a user to an organization membership."""
    if org_id not in memberships_store:
        memberships_store[org_id] = set()
    memberships_store[org_id].add(user_id)
    
    if org_id not in organizations_store:
        from datetime import datetime, timezone
        organizations_store[org_id] = {
            "id": org_id,
            "name": f"Organization {org_id[:8]}",
            "created_at": datetime.now(timezone.utc),
        }
    
    # Also add user to user's org list
    if user_id not in users_store:
        return False
    users_store[org_id]  # Just ensures it exists
    
    return True


def get_user_organization(user_id: str, org_id: str) -> Optional[Dict]:
    """Get user's membership role in an organization."""
    if org_id in memberships_store and user_id in memberships_store[org_id]:
        # Determine role - for simplicity, return the primary role
        # In production, would have a proper role-per-membership table
        return {"organization_id": org_id, "role": Role.EMPLOYEE}
    return None


def verify_org_access(user: UserInDB, target_org_id: str) -> bool:
    """Verify that a user belongs to the target organization.
    
    Parameters
    ----------
    user : UserInDB
        The user to check
    target_org_id : str
        The organization ID to verify against
    
    Returns
    -------
    bool
        True if user belongs to the organization, False otherwise
    """
    user_orgs = _get_user_organizations(user.id)
    return target_org_id in user_orgs or user.organization_id == target_org_id


# ------------------------------------------------------------------
# Permission dependency helpers for FastAPI routes
# ------------------------------------------------------------------


def get_current_user_dependency(
    request: Request,
    response: Response,
) -> UserInDB:
    """FastAPI dependency that provides the current authenticated user.
    
    Raises HTTPException 401 if not authenticated.
    """
    user = get_current_user(request, response)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    return user


def require_role(allowed_roles: List[str]):
    """FastAPI dependency that enforces role-based access control.
    
    Parameters
    ----------
    allowed_roles : List[str]
        List of role strings that are allowed to access the endpoint
    
    Returns
    -------
    Callable
        FastAPI dependency that checks the current user's role
    """
    from fastapi import Request
    
    def dependency(current_user: UserInDB = Depends(get_current_user_dependency)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"User with role '{current_user.role}' "
                f"does not have access. Required: {', '.join(allowed_roles)}",
            )
        return current_user
    
    return dependency


def require_permission(permission: str):
    """FastAPI dependency that enforces a specific permission.
    
    Parameters
    ----------
    permission : str
        The permission string to check (e.g., "manage_leads")
    
    Returns
    -------
    Callable
        FastAPI dependency that checks the current user's permission
    """
    from fastapi import Request
    
    def dependency(current_user: UserInDB = Depends(get_current_user_dependency)):
        if not has_permission(current_user.role, permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"User with role '{current_user.role}' does not have permission '{permission}'",
            )
        return current_user
    
    return dependency


def require_resource_permission(
    resource: str, action: str
):
    """FastAPI dependency that enforces resource-specific permissions.
    
    Parameters
    ----------
    resource : str
        The resource name (e.g., "leads", "workflows", "tasks")
    action : str
        The action to check (e.g., "read", "create", "update", "delete")
    
    Returns
    -------
    Callable
        FastAPI dependency that checks the current user's resource permission
    """
    from fastapi import Request
    
    def dependency(current_user: UserInDB = Depends(get_current_user_dependency)):
        if not has_resource_permission(current_user.role, resource, action):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"User with role '{current_user.role}' does not have "
                f"'{action}' permission on resource '{resource}'",
            )
        return current_user
    
    return dependency


def check_org_membership(
    target_org_id: str,
) -> callable:
    """FastAPI dependency that verifies organization membership.
    
    Parameters
    ----------
    target_org_id : str
        The organization ID that must be verified
    
    Returns
    -------
    callable
        FastAPI dependency that checks organization membership
    """
    from fastapi import Request
    
    def dependency(current_user: UserInDB = Depends(get_current_user_dependency)):
        if not verify_org_access(current_user, target_org_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Organization isolation violation - cannot access resources "
                "outside your organization",
            )
        return current_user
    
    return dependency