from typing import List, Optional

from pydantic import BaseModel, Field


class ApprovalDecisionRequest(BaseModel):
    feedback: Optional[str] = Field(default=None, max_length=1000)


class ApprovalResponse(BaseModel):
    id: int
    workflow_id: int
    lead_id: int
    proposed_action: str
    response_draft: Optional[str] = None
    draft_version: int = 1
    status: str
    feedback: Optional[str] = None
    created_at: str
    decided_at: Optional[str] = None


class ApprovalListResponse(BaseModel):
    approvals: List[ApprovalResponse]
    total: int
