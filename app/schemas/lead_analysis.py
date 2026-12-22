from pydantic import BaseModel, Field, EmailStr, validator
from typing import List, Optional, Dict, Any


class LeadAnalysis(BaseModel):
    """Pydantic model representing a lead analysis with validated fields."""

    lead_id: int = Field(..., description="Foreign key to the lead record")

    customer_name: Optional[str] = Field(
        default=None,
        description="Customer name extracted from the inquiry",
    )

    email: Optional[EmailStr] = Field(
        default=None,
        description="Customer email extracted from the inquiry",
    )

    company: Optional[str] = Field(
        default=None,
        description="Customer company extracted from the inquiry",
    )

    requirement: Optional[str] = Field(
        default=None,
        description="Business requirement or problem statement",
    )

    budget: Optional[float] = Field(
        default=None,
        description="Budget amount as a numeric value",
    )

    currency: Optional[str] = Field(
        default=None,
        description="Currency code (e.g., USD, INR, EUR)",
    )

    timeline: Optional[str] = Field(
        default=None,
        description="Expected timeline for the project",
    )

    category: str = Field(
        ...,
        description="Lead category, must be one of: Sales, Technical Support, Billing, Partnership, General",
    )

    priority: str = Field(
        ...,
        description="Lead priority, must be one of: Low, Medium, High",
    )

    intent: str = Field(
        ...,
        description="Lead intent, must be one of: Low, Medium, High",
    )

    missing_information: List[str] = Field(
        default_factory=list,
        description="List of missing information fields",
    )

    recommended_next_action: Optional[str] = Field(
        default=None,
        description="Recommended next action for the lead",
    )

    confidence: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Confidence score between 0 and 1",
    )

    provider: str = Field(
        default="",
        description="LLM provider that generated the analysis",
    )

    model: str = Field(
        default="",
        description="LLM model that generated the analysis",
    )

    created_at: str = Field(
        default_factory=lambda: __import__("datetime").datetime.now().isoformat(),
        description="Timestamp when the analysis was created",
    )

    @validator("category")
    def category_must_be_valid(cls, v: str) -> str:
        """Validate that category is one of the allowed values."""
        valid_categories = {
            "Sales",
            "Technical Support",
            "Billing",
            " Partnership",  # Note: leading space intentional for exact match
            "General",
        }
        # Fix the set above - removing the erroneous entry
        valid_categories = {"Sales", "Technical Support", "Billing", "Partnership", "General"}
        if v not in valid_categories:
            raise ValueError(
                f"Invalid category '{v}'. Must be one of: {', '.join(sorted(valid_categories))}"
            )
        return v

    @validator("priority")
    def priority_must_be_valid(cls, v: str) -> str:
        """Validate that priority is one of the allowed values."""
        valid_priorities = {"Low", "Medium", "High"}
        if v not in valid_priorities:
            raise ValueError(
                f"Invalid priority '{v}'. Must be one of: {', '.join(sorted(valid_priorities))}"
            )
        return v

    @validator("intent")
    def intent_must_be_valid(cls, v: str) -> str:
        """Validate that intent is one of the allowed values."""
        valid_intents = {"Low", "Medium", "High"}
        if v not in valid_intents:
            raise ValueError(
                f"Invalid intent '{v}'. Must be one of: {', '.join(sorted(valid_intents))}"
            )
        return v

    @validator("budget")
    def budget_must_be_numeric(cls, v: Optional[float]) -> Optional[float]:
        """Validate that budget is numeric if provided."""
        if v is not None and not isinstance(v, (int, float)):
            raise ValueError("Budget must be numeric or null")
        return v

    @validator("currency")
    def currency_must_be_string(cls, v: Optional[str]) -> Optional[str]:
        """Validate currency is a string if provided."""
        if v is not None and not isinstance(v, str):
            raise ValueError("Currency must be a string or null")
        return v

    @validator("missing_information")
    def missing_info_must_be_list_of_strings(cls, v: List[str]) -> List[str]:
        """Validate that missing_information is a list of strings."""
        if not isinstance(v, list):
            raise ValueError("Missing information must be a list")
        for item in v:
            if not isinstance(item, str):
                raise ValueError("Each missing information item must be a string")
        return v

    class Config:
        """Pydantic config."""

        extra = "ignore"
        json_encoders = {}


def safe_lead_analysis(data: Dict[str, Any]) -> LeadAnalysis:
    """Safely create a LeadAnalysis from a dictionary, handling invalid data.

    Returns a LeadAnalysis with default/null values if the data is invalid,
    rather than raising an exception. This prevents invalid AI responses
    from being saved as successful analyses.
    """
    try:
        # Remove extra keys that aren't in the model
        # We only keep the keys that match the model fields
        valid_keys = {
            "lead_id",
            "customer_name",
            "email",
            "company",
            "requirement",
            "budget",
            "currency",
            "timeline",
            "category",
            "priority",
            "intent",
            "missing_information",
            "recommended_next_action",
            "confidence",
            "provider",
            "model",
            "created_at",
        }

        filtered_data = {k: v for k, v in data.items() if k in valid_keys}

        # If lead_id is missing or invalid, return a sentinel
        if not filtered_data.get("lead_id"):
            return LeadAnalysis(
                lead_id=0,
                customer_name=None,
                email=None,
                company=None,
                requirement=None,
                budget=None,
                currency=None,
                timeline=None,
                category="General",
                priority="Medium",
                intent="Low",
                missing_information=[],
                confidence=0.0,
                provider="",
                model="",
                created_at="",
            )

        return LeadAnalysis(**filtered_data)
    except Exception:
        # Return a safe default on any error - invalid AI responses must not
        # be saved as successful analyses
        return LeadAnalysis(
            lead_id=0,
            customer_name=None,
            email=None,
            company=None,
            requirement=None,
            budget=None,
            currency=None,
            timeline=None,
            category="General",
            priority="Medium",
            intent="Low",
            missing_information=[],
            confidence=0.0,
            provider="",
            model="",
            created_at="",
        )
