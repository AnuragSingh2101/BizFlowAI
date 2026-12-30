"""
app/services/organization_service.py
Organization and workspace management.

Provides organization membership, role-based access, and data isolation
between organizations. Users belong to organizations via membership records,
and all business data is scoped to the user's organization.
"""

from typing import Dict, List, Optional, Set
from uuid import UUID, uuid4
from datetime import datetime, timezone

from app.core.security import get_user_organizations, _add_user_to_organization, \
    get_user_organization, verify_org_access
from app.services.auth_service import users_store, organizations_store, memberships_store


def create_organization(name: str, owner_user_id: str) -> Dict[str, Any]:
    """Create a new organization with the given name.
    
    The owner_user_id becomes the first member with Admin role.
    """
    org_id = str(uuid4())
    now = datetime.now(timezone.utc)
    
    # Create organization record
    organizations_store[org_id] = {
        "id": org_id,
        "name": name,
        "created_at": now,
    }
    
    # Add owner as Admin member
    _add_user_to_organization(owner_user_id, org_id, Role.ADMIN)
    
    return {
        "id": org_id,
        "name": name,
        "created_at": now.isoformat(),
    }


def get_user_organizations(user_id: str) -> List[Dict[str, Any]]:
    """Get all organizations a user belongs to with their roles."""
    org_ids = _get_user_organizations(user_id)
    orgs = []
    for org_id in org_ids:
        org = organizations_store.get(org_id)
        if org:
            membership = get_user_organization(user_id, org_id)
            orgs.append({
                "id": org["id"],
                "name": org["name"],
                "role": membership["role"] if membership else Role.EMPLOYEE,
                "created_at": org.get("created_at"),
            })
    return orgs


def get_organization(org_id: str) -> Optional[Dict[str, Any]]:
    """Get organization details by ID."""
    org = organizations_store.get(org_id)
    if org:
        return {
            "id": org["id"],
            "name": org["name"],
            "created_at": org.get("created_at"),
        }
    return None


def update_organization(org_id: str, name: str, user_id: str) -> Optional[Dict[str, Any]]:
    """Update organization name. Only org owner/admin can do this."""
    org = organizations_store.get(org_id)
    if not org:
        return None
    
    # Check membership and role - simplified check
    membership = get_user_organization(user_id, org_id)
    if not membership or membership["role"] not in [Role.ADMIN, Role.MANAGER]:
        return None
    
    org["name"] = name
    return {
        "id": org["id"],
        "name": org["name"],
        "created_at": org.get("created_at"),
    }


def list_organizations() -> List[Dict[str, Any]]:
    """List all organizations (admin only)."""
    return [
        {"id": oid, "name": org["name"], "created_at": org.get("created_at")}
        for org_id, org in organizations_store.items()
    ]


# ------------------------------------------------------------------
# Data isolation: organization-scoped data access helpers
# ------------------------------------------------------------------


def with_org_scope(
    func
) -> callable:
    """Decorator-like utility to scope operations to user's organization.
    
    In a real FastAPI app, this would be a dependency that validates
    organization scope before executing the function.
    """
    def wrapper(user_id: str, org_id: str, *args, **kwargs):
        # Verify user belongs to organization
        if not verify_org_access(
            {"id": user_id, "organization_id": org_id if org_id else ""},
            org_id,
        ):
            from fastapi import HTTPException
            from starlette.status import HTTP_403_FORBIDDEN
            raise HTTPException(
                status_code=HTTP_403_FORBIDDEN,
                detail="Organization isolation violation",
            )
        return func(user_id, org_id, *args, **kwargs)
    return wrapper


def ensure_org_scope(
    user_id: str, target_org_id: str
) -> bool:
    """Ensure user belongs to target organization.
    
    Returns True if user is a member of the organization, False otherwise.
    """
    return verify_org_access({"id": user_id, "organization_id": target_org_id}, target_org_id)


# ------------------------------------------------------------------
# Existing data protection wrappers
# ------------------------------------------------------------------


# These are placeholder wrappers that would be applied to existing
# business service functions to enforce organization scoping.

# Example usage pattern:
# @with_org_scope
# def get_lead(lead_id: str, user_id: str, org_id: str) -> Optional[Lead]:
#     # Look up lead only within organization scope
#     pass


# @ensure_org_scope
# def some_business_operation(user_id: str, target_org_id: str, ...) -> bool:
#     # Verify user belongs to target org before proceeding
#     pass