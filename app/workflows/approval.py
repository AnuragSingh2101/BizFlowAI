from datetime import datetime, timezone
from typing import Dict, Set

VALID_APPROVAL_STATUSES = {"Pending", "Approved", "Rejected", "Revision Requested"}

_ALLOWED_TRANSITIONS: Dict[str, Set[str]] = {
    "Pending": {"Approved", "Rejected", "Revision Requested"},
    "Revision Requested": {"Pending", "Approved", "Rejected"},
    "Approved": set(),
    "Rejected": set(),
}


class InvalidApprovalTransitionError(Exception):
    """Raised when an approval transition is not allowed."""


def validate_transition(current_status: str, target_status: str) -> None:
    """Validate that an approval can move from current_status to target_status."""
    allowed = _ALLOWED_TRANSITIONS.get(current_status, set())
    if target_status not in allowed:
        raise InvalidApprovalTransitionError(
            f"Cannot transition approval from '{current_status}' to '{target_status}'."
        )


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()
