from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any, List, Optional

from app.database.db import get_connection, get_lead_by_id
from app.services.activity_service import log_activity, get_activities_by_lead, get_recent_activities


router = APIRouter(
    prefix="/api/leads",
    tags=["Activities"]
)


@router.get(
    "/{lead_id}/activities",
    response_model=List[Dict[str, Any]]
)
def get_lead_activities(lead_id: int):
    """
    Retrieve the activity history for a lead.

    Returns a list of activity events including:
    - Lead created
    - Lead analyzed
    - Lead scored
    - Recommendation generated
    - Follow-up task created
    - Follow-up task updated
    - Follow-up task completed
    """
    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    activities = get_activities_by_lead(lead_id)
    return activities


@router.post(
    "/{lead_id}/activities",
    status_code=status.HTTP_201_CREATED
)
def log_activity_endpoint(
    lead_id: int,
    event_type: str,
    description: str,
    metadata: Optional[Dict[str, Any]] = None,
):
    """
    Log an activity event for a lead.

    Supported event types:
    - lead_created
    - lead_analyzed
    - lead_scored
    - recommendation_generated
    - task_created
    - task_updated
    - task_completed
    - activity_logged

    Metadata is optional and should not contain API keys or sensitive data.
    """
    # Validate event type
    valid_types = {
        "lead_created",
        "lead_analyzed",
        "lead_scored",
        "recommendation_generated",
        "task_created",
        "task_updated",
        "task_completed",
        "activity_logged",
    }
    if event_type not in valid_types:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid event_type: {event_type}. Must be one of: {', '.join(valid_types)}"
        )

    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    try:
        activity = log_activity(
            lead_id=lead_id,
            event_type=event_type,
            description=description,
            metadata=metadata,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=422,
            detail=str(e)
        )

    return activity