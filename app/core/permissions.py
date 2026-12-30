"""
app/core/permissions.py
Role-based access control and authorization dependencies.

Provides reusable FastAPI dependencies for enforcing permissions
at the backend. Never trusts role values submitted by clients -
always derives permissions from authenticated membership.
"""

from fastapi import HTTPException, status
from typing import List, Set, Optional

# Role constants
class Role:
    """Role constants for the application."""
    ADMIN = "admin"
    MANAGER = "manager"  
    EMPLOYEE = "employee"

# Role hierarchy (for escalation prevention)
ROLE_HIERARCHY = {
    Role.EMPLOYEE: 1,
    Role.MANAGER: 2,
    Role.ADMIN: 3,
}

# Permission definitions per role
PERMISSIONS = {
    Role.ADMIN: {
        "manage_organization_users",
        "manage_organization_settings",
        "access_evaluation_reports",
        "trigger_live_evaluations",
        "manage_leads",
        "manage_documents",
        "manage_workflows",
        "manage_tasks",
        "view_all_analytics",
    },
    Role.MANAGER: {
        "manage_leads",
        "execute_workflows",
        "approve_workflow_actions",
        "manage_followup_tasks",
        "view_analytics",
    },
    Role.EMPLOYEE: {
        "manage_permitted_leads",
        "run_ai_analysis",
        "generate_recommendations",
        "generate_response_drafts",
        "execute_permitted_workflows",
        "manage_assigned_tasks",
    },
}

# Resource-specific permissions
RESOURCE_PERMISSIONS = {
    "leads": {
        Role.ADMIN: {"read", "create", "update", "delete"},
        Role.MANAGER: {"read", "create", "update"},
        Role.EMPLOYEE: {"read"},
    },
    "workflows": {
        Role.ADMIN: {"read", "create", "update", "delete", "approve", "revise"},
        Role.MANAGER: {"read", "execute", "approve"},
        Role.EMPLOYEE: {"read", "execute"},
    },
    "tasks": {
        Role.ADMIN: {"read", "create", "update", "delete"},
        Role.MANAGER: {"read", "create", "update"},
        Role.EMPLOYEE: {"read", "create"},
    },
    "evaluations": {
        Role.ADMIN: {"read", "create", "manage"},
        Role.MANAGER: {"read"},
        Role.EMPLOYEE: {"read"},
    },
}


def check_role(role: str) -> bool:
    """Validate that a role string is recognized."""
    return role in [Role.ADMIN, Role.MANAGER, Role.EMPLOYEE]


def has_permission(role: str, permission: str) -> bool:
    """Check if a role has a specific permission."""
    if not check_role(role):
        return False
    return permission in PERMISSIONS.get(role, set())


def has_resource_permission(role: str, resource: str, action: str) -> bool:
    """Check if a role has a specific action on a resource."""
    if not check_role(role):
        return False
    resource_actions = RESOURCE_PERMISSIONS.get(resource, {})
    return action in resource_actions.get(role, set())


def raise_forbidden(role: str, permission: str) -> None:
    """Raise a 403 Forbidden exception with descriptive message."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=f"User with role '{role}' does not have permission '{permission}'"
    )


def raise_unauthorized(message: str = "Not authenticated") -> None:
    """Raise a 401 Unauthorized exception."""
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=message
    )


def raise_forbidden_role_escalation(
    current_role: str, requested_role: str
) -> None:
    """Raise 403 for role escalation attempts."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=f"Role escalation denied: cannot upgrade from '{current_role}' to '{requested_role}'"
    )


def raise_org_isolation_violation() -> None:
    """Raise 403 for organization isolation violations."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Organization isolation violation - cannot access resources outside your organization"
    )