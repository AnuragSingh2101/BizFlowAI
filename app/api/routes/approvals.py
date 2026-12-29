from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.approval import (
    ApprovalDecisionRequest,
    ApprovalListResponse,
    ApprovalResponse,
)
from app.services.approval_service import ApprovalNotFoundError, ApprovalService
from app.workflows.approval import InvalidApprovalTransitionError
from app.workflows.runner import WorkflowConflictError

router = APIRouter(tags=["Approvals"])


def _get_service() -> ApprovalService:
    return ApprovalService()


@router.get("/", response_model=ApprovalListResponse)
def list_approvals(status_filter: Optional[str] = Query(default=None, alias="status")):
    """List human-in-the-loop approval records."""
    items = _get_service().list_approvals(status=status_filter)
    return {"approvals": items, "total": len(items)}


@router.get("/{approval_id}", response_model=ApprovalResponse)
def get_approval(approval_id: int):
    try:
        return _get_service().get_approval(approval_id)
    except ApprovalNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("/{approval_id}/approve", response_model=ApprovalResponse)
def approve_action(approval_id: int, payload: ApprovalDecisionRequest = ApprovalDecisionRequest()):
    """Approve the proposed action and resume the paused workflow."""
    try:
        return _get_service().decide(approval_id, "Approved", payload.feedback)
    except ApprovalNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except (InvalidApprovalTransitionError, WorkflowConflictError) as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/{approval_id}/reject", response_model=ApprovalResponse)
def reject_action(approval_id: int, payload: ApprovalDecisionRequest = ApprovalDecisionRequest()):
    """Reject the proposed action and safely terminate the workflow."""
    try:
        return _get_service().decide(approval_id, "Rejected", payload.feedback)
    except ApprovalNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except (InvalidApprovalTransitionError, WorkflowConflictError) as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/{approval_id}/revise", response_model=ApprovalResponse)
def revise_action(approval_id: int, payload: ApprovalDecisionRequest):
    """Request a draft revision with human feedback and re-queue for approval."""
    try:
        return _get_service().decide(approval_id, "Revision Requested", payload.feedback)
    except ApprovalNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except (InvalidApprovalTransitionError, WorkflowConflictError) as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
