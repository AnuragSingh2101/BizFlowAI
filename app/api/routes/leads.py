
from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any

from app.schemas.lead import LeadCreate, LeadResponse
from app.schemas.lead_analysis import LeadAnalysis, safe_lead_analysis
from app.database.db import get_connection, init_db, create_lead, get_all_leads
from app.services.llm_client import generate_llm_response
from app.agents.lead_agent import get_lead_extraction_agent, LeadExtractionAgent
from app.agents.classification_agent import get_classification_agent, ClassificationAgent


router = APIRouter(
    tags=["Leads"]
)


@router.post(
    "/",
    response_model=LeadResponse,
    status_code=status.HTTP_201_CREATED
)
def submit_lead(lead: LeadCreate):
    """Accept and store a new customer inquiry."""

    try:
        saved_lead = create_lead(
            lead.model_dump()
        )

        return saved_lead

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save lead."
        ) from error


@router.get("/", response_model=list[LeadResponse])
def list_leads():
    """Return all stored customer inquiries."""
    return get_all_leads()


@router.get("/{lead_id}", response_model=LeadResponse)
def get_lead(lead_id: int):
    """Retrieve a specific lead by ID."""

    from app.database.db import get_connection

    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM leads WHERE id = ?",
            (lead_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    return dict(row)


@router.post(
    "/{lead_id}/analyze",
    response_model=LeadAnalysis,
    status_code=status.HTTP_201_CREATED
)
def analyze_lead(lead_id: int):
    """Analyze a lead: extract information, classify, and save analysis.

    Runs lead extraction, classification, validates responses,
    and persists the analysis to the database.
    """

    from app.database.db import get_connection, get_lead_by_id

    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    # Retrieve the lead's inquiry message
    with get_connection() as connection:
        lead_row = connection.execute(
            "SELECT message FROM leads WHERE id = ?",
            (lead_id,),
        ).fetchone()

    if lead_row is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead inquiry not found for id {lead_id}"
        )

    inquiry = lead_row["message"]

    # Step 1: Extract lead information
    extraction_agent = get_lead_extraction_agent()
    extracted_data = extraction_agent.extract(inquiry)

    # Step 2: Classify the lead
    classification_agent = get_classification_agent()
    classification = classification_agent.classify(inquiry)

    # Step 3: Combine extracted and classified data
    combined_data = {
        "lead_id": lead_id,
        "customer_name": extracted_data.get("name"),
        "email": extracted_data.get("email"),
        "company": extracted_data.get("company"),
        "requirement": extracted_data.get("requirement"),
        "budget": extracted_data.get("budget"),
        "currency": extracted_data.get("currency"),
        "timeline": extracted_data.get("timeline"),
        "missing_information": extracted_data.get("missing_info", []),
        "category": classification.get("category", "General"),
        "priority": classification.get("priority", "Medium"),
        "intent": classification.get("intent", "Low"),
        "recommended_next_action": classification.get("recommended_next_action", "Review manually"),
        "missing_information": extracted_data.get("missing_info", []),
        "provider": "",
        "model": "",
    }

    # Step 4: Validate with Pydantic (safely handles invalid AI responses)
    analysis = safe_lead_analysis(combined_data)

    # Check if analysis is valid - safe_lead_analysis returns a sentinel
    # with lead_id=0 when the AI response is invalid. In that case, return
    # a 422 error instead of saving invalid data.
    if analysis.lead_id == 0:
        raise HTTPException(
            status_code=422,
            detail="Unable to analyze lead: invalid AI response. "
                   "The lead data could not be validated. "
                   "Please ensure the inquiry contains sufficient information "
                   "and try again."
        )

    # Step 5: Save analysis to database
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO lead_analyses
            (lead_id, extracted_data, classification, priority, intent,
             recommended_next_action, confidence, provider, model)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                analysis.lead_id,
                str(analysis.model_dump()),
                analysis.category,
                analysis.priority,
                analysis.intent,
                analysis.recommended_next_action,
                analysis.confidence,
                analysis.provider,
                analysis.model,
            ),
        )
        connection.commit()

        # Retrieve the saved analysis
        analysis_row = connection.execute(
            "SELECT * FROM lead_analyses WHERE lead_id = ? ORDER BY id DESC LIMIT 1",
            (lead_id,),
        ).fetchone()

    return dict(analysis_row)


@router.get(
    "/{lead_id}/analysis",
    response_model=Dict[str, Any]
)
def get_lead_analysis(lead_id: int):
    """Retrieve the latest analysis for a lead.

    Returns a proper 404 if no analysis exists.
    """

    from app.database.db import get_connection

    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM lead_analyses WHERE lead_id = ? ORDER BY id DESC LIMIT 1",
            (lead_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail=f"No analysis found for lead with id {lead_id}"
        )

    return dict(row)
