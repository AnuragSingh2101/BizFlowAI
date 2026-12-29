from typing import Optional

from pydantic import BaseModel, Field


class WebhookLeadPayload(BaseModel):
    event_id: str = Field(..., min_length=1, max_length=128)
    event_type: str = Field(default="lead.created", max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    email: Optional[str] = Field(default=None, max_length=200)
    company: Optional[str] = Field(default=None, max_length=200)
    message: str = Field(..., min_length=1, max_length=5000)
    source: str = Field(default="webhook", max_length=50)


class WebhookLeadResponse(BaseModel):
    event_id: str
    lead_id: int
    workflow_id: int
    status: str
    duplicate: bool = False
