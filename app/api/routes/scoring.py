from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any

from app.database.db import get_connection, init_db
from app.schemas.lead_score import LeadScore
from app.agents.scoring_agent import get_scoring_agent


router = APIRouter(
    prefix="/api/leads",
    tags=["Scoring"]
)


@router.post(
    "/{lead_id}/score",
    response_model=LeadScore,
    status_code=status.HTTP_201_CREATED
)
def score_lead(lead_id: int):
    """
    Calculate and save a score for a lead.

    Retrieves the lead's AI analysis and applies deterministic scoring
    based on business rules (budget suitability, requirement clarity,
    purchase intent, urgency). The score is between 0 and 100.

    Returns:
    - score: int (0-100)
    - priority: Low/Medium/High
    - breakdown: per-category scores
    - explanation: human-readable reasons
    - unknown_signals: signals that could not be determined
    """
    # Verify lead exists
    from app.database.db import get_lead_by_id
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    agent = get_scoring_agent()
    result = agent.score_lead(lead_id)

    # Validate and return using Pydantic model
    # The result from the agent already has the right structure,
    # but we need to ensure lead_id is set correctly
    result["lead_id"] = lead_id

    # Ensure breakdown keys are correct
    breakdown = result.get("breakdown", {})
    required_keys = {"budget_suitability", "requirement_clarity", "purchase_intent", "urgency"}
    if not required_keys.issubset(set(breakdown.keys())):
        # Add missing keys with 0
        for key in required_keys:
            if key not in breakdown:
                breakdown[key] = 0

    # Recalculate total to match breakdown
    total = sum(breakdown.values())
    result["score"] = total

    # Ensure priority is set correctly
    # Use the thresholds: 0-39 Low, 40-69 Medium, 70-100 High
    s = total
    if s >= 70:
        result["priority"] = "High"
    elif s >= 40:
        result["priority"] = "Medium"
    else:
        result["priority"] = "Low"

    return result


@router.get(
    "/{lead_id}/score",
    response_model=Dict[str, Any]
)
def get_latest_score(lead_id: int):
    """
    Retrieve the latest score for a lead.

    Returns the most recent score record, or 404 if no score exists.
    """
    from app.database.db import get_connection

    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT * FROM lead_scores
            WHERE lead_id = ?
            ORDER BY id DESC LIMIT 1
            """,
            (lead_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail=f"No score found for lead with id {lead_id}"
        )

    # Convert the row to a dict-like structure
    # Column order: id, lead_id, score, priority, breakdown, explanation, unknown_signals, analyzed_at
    breakdown_str = row[4] if len(row) > 4 else "{}"
    unknown_str = row[6] if len(row) > 6 else "[]"

    try:
        import json
        breakdown = json.loads(breakdown_str) if breakdown_str else {}
        unknown_signals = json.loads(unknown_str) if unknown_str else []
    except (json.JSONDecodeError, TypeError):
        breakdown = {}
        unknown_signals = []

    return {
        "id": row[0],
        "lead_id": row[1],
        "score": row[2],
        "priority": row[3],
        "breakdown": breakdown,
        "explanation": row[5] if len(row) > 5 else [],
        "unknown_signals": unknown_signals,
        "analyzed_at": row[7] if len(row) > 7 else None,
    }