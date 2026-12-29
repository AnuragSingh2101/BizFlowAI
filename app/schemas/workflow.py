from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class WorkflowRunRequest(BaseModel):
    lead_id: int = Field(..., ge=1)
    trigger_type: str = Field(default="manual", max_length=50)


class WorkflowRunResponse(BaseModel):
    id: int
    lead_id: int
    thread_id: str
    status: str
    trigger_type: str
    current_step: str
    started_at: str
    completed_at: Optional[str] = None
    error_message: Optional[str] = None


class WorkflowStepResponse(BaseModel):
    id: int
    workflow_id: int
    node_name: str
    status: str
    started_at: str
    completed_at: Optional[str] = None
    duration_ms: int = 0
    safe_output_metadata: Optional[Dict[str, Any]] = None
    error_type: Optional[str] = None


class WorkflowListResponse(BaseModel):
    workflows: List[WorkflowRunResponse]
    total: int
