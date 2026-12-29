from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.workflow import (
    WorkflowListResponse,
    WorkflowRunRequest,
    WorkflowRunResponse,
    WorkflowStepResponse,
)
from app.services.workflow_service import WorkflowService
from app.workflows.runner import (
    WorkflowConflictError,
    WorkflowError,
    WorkflowNotFoundError,
)

router = APIRouter(tags=["Workflows"])


def _get_service() -> WorkflowService:
    return WorkflowService()


@router.post("/run", response_model=WorkflowRunResponse, status_code=status.HTTP_201_CREATED)
def run_workflow(payload: WorkflowRunRequest):
    """Start a LangGraph workflow for an existing lead."""
    try:
        wf = _get_service().run_for_lead(lead_id=payload.lead_id, trigger_type=payload.trigger_type)
        wf.pop("state_snapshot", None)
        return wf
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except WorkflowError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))


@router.get("/", response_model=WorkflowListResponse)
def list_workflows(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    lead_id: Optional[int] = Query(default=None, ge=1),
):
    """List workflow runs with optional status and lead_id filters."""
    items = _get_service().list_workflows(status=status_filter, lead_id=lead_id)
    return {"workflows": items, "total": len(items)}


@router.get("/{workflow_id}", response_model=WorkflowRunResponse)
def get_workflow(workflow_id: int):
    try:
        return _get_service().get_workflow(workflow_id)
    except WorkflowNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("/{workflow_id}/steps", response_model=List[WorkflowStepResponse])
def get_workflow_steps(workflow_id: int):
    try:
        return _get_service().get_steps(workflow_id)
    except WorkflowNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("/{workflow_id}/retry", response_model=WorkflowRunResponse)
def retry_workflow(workflow_id: int):
    try:
        wf = _get_service().retry_workflow(workflow_id)
        wf.pop("state_snapshot", None)
        return wf
    except WorkflowNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except WorkflowConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/{workflow_id}/cancel", response_model=WorkflowRunResponse)
def cancel_workflow(workflow_id: int):
    try:
        return _get_service().cancel_workflow(workflow_id)
    except WorkflowNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except WorkflowConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
