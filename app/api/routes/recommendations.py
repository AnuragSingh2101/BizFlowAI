from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any

from app.database.db import get_connection
from app.schemas.lead_score import Recommendation
from app.agents.recommendation_agent import get_recommendation_agent


router = APIRouter(
    prefix="/api/leads",
    tags=["Recommendations"]
)


@router.get(
    "/{lead_id}/recommendations",
    response_model=Recommendation
)
def get_recommendation(lead_id: int):
    """
    Generate recommended next actions based on the lead's
    latest analysis and score.

    Recommendations are determined by:
    - Lead category (Sales, Technical Support, Billing, Partnership, General)
    - Lead priority (Low, Medium, High)
    - Lead score (0-100)
    - Missing information
    - Customer budget
    - Purchase intent
    """
    # Verify lead exists
    from app.database.db import get_lead_by_id
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    agent = get_recommendation_agent()
    recommendation = agent.get_recommendation_for_lead(lead_id)

    if recommendation is None:
        raise HTTPException(
            status_code=404,
            detail=f"No analysis found for lead with id {lead_id}; cannot generate recommendation"
        )

    return recommendation