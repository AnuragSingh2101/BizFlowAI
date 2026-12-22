from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any, List
from datetime import date


class LeadScore(BaseModel):
    """Pydantic model representing a lead score with validation."""

    lead_id: int = Field(..., description="Foreign key to the lead record")

    score: int = Field(
        ..., ge=0, le=100, description="Lead score between 0 and 100"
    )

    priority: str = Field(
        ...,
        description="Lead priority: Low (0-39), Medium (40-69), High (70-100)",
    )

    breakdown: Dict[str, int] = Field(
        ...,
        description="Per-category breakdown: budget_suitability, requirement_clarity, purchase_intent, urgency",
    )

    explanation: List[str] = Field(
        ...,
        description="Human-readable explanation of the score",
    )

    unknown_signals: List[str] = Field(
        default_factory=list,
        description="Signals that were unknown or could not be determined",
    )

    analyzed_at: str = Field(
        default_factory=lambda: __import__("datetime").datetime.now().isoformat(),
        description="Timestamp when the score was calculated",
    )

    @validator("score")
    def score_must_be_between_0_and_100(cls, v: int) -> int:
        """Validate that the score is between 0 and 100."""
        if v < 0 or v > 100:
            raise ValueError("Score must be between 0 and 100")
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

    @validator("breakdown")
    def breakdown_must_have_required_keys(cls, v: Dict[str, int]) -> Dict[str, int]:
        """Validate that breakdown contains the required keys."""
        required_keys = {"budget_suitability", "requirement_clarity", "purchase_intent", "urgency"}
        if not required_keys.issubset(set(v.keys())):
            raise ValueError(
                f"Breakdown must contain keys: {required_keys}"
            )
        return v

    @validator("unknown_signals")
    def unknown_signals_must_be_list_of_strings(cls, v: List[str]) -> List[str]:
        """Validate that unknown_signals is a list of strings."""
        for item in v:
            if not isinstance(item, str):
                raise ValueError("Each unknown signal must be a string")
        return v


class Recommendation(BaseModel):
    """Pydantic model for a lead recommendation."""

    lead_id: int = Field(..., description="Foreign key to the lead record")

    category: str = Field(
        ...,
        description="Lead category: Sales, Technical Support, Billing, Partnership, General",
    )

    priority: str = Field(
        ...,
        description="Lead priority: Low, Medium, High",
    )

    score: int = Field(
        ...,
        ge=0,
        le=100,
        description="Lead score",
    )

    recommendation: str = Field(
        ...,
        description="Recommended next action",
    )

    reason: str = Field(
        ...,
        description="Reason for the recommendation",
    )

    generated_at: str = Field(
        default_factory=lambda: __import__("datetime").datetime.now().isoformat(),
        description="Timestamp when the recommendation was generated",
    )

    @validator("category")
    def category_must_be_valid(cls, v: str) -> str:
        """Validate that category is one of the allowed values."""
        valid_categories = {"Sales", "Technical Support", "Billing", "Partnership", "General"}
        if v not in valid_categories:
            raise ValueError(
                f"Invalid category '{v}'. Must be one of: {', '.join(sorted(valid_categories))}"
            )
        return v

    @validator("priority")
    def priority_must_be_valid_rec(cls, v: str) -> str:
        """Validate that priority is one of the allowed values."""
        valid_priorities = {"Low", "Medium", "High"}
        if v not in valid_priorities:
            raise ValueError(
                f"Invalid priority '{v}'. Must be one of: {', '.join(sorted(valid_priorities))}"
            )
        return v


class Task(BaseModel):
    """Pydantic model representing a follow-up task with validation."""

    id: int = Field(..., description="Task ID")

    lead_id: int = Field(..., description="Foreign key to the lead record")

    title: str = Field(
        ..., min_length=1, max_length=200, description="Task title"
    )

    description: Optional[str] = Field(
        default=None, description="Task description"
    )

    priority: str = Field(
        default="Medium",
        description="Task priority: Low, Medium, High",
    )

    status: str = Field(
        default="Pending",
        description="Task status: Pending, In Progress, Completed, Cancelled",
    )

    due_date: Optional[date] = Field(
        default=None, description="Due date for the task"
    )

    created_at: str = Field(
        default_factory=lambda: __import__("datetime").datetime.now().isoformat(),
        description="Timestamp when the task was created",
    )

    updated_at: Optional[str] = Field(
        default=None, description="Timestamp when the task was last updated"
    )

    completed_at: Optional[str] = Field(
        default=None, description="Timestamp when the task was completed"
    )

    @validator("priority")
    def priority_must_be_valid(cls, v: str) -> str:
        """Validate that priority is one of the allowed values."""
        valid_priorities = {"Low", "Medium", "High"}
        if v not in valid_priorities:
            raise ValueError(
                f"Invalid priority '{v}'. Must be one of: {', '.join(sorted(valid_priorities))}"
            )
        return v

    @validator("status")
    def status_must_be_valid(cls, v: str) -> str:
        """Validate that status is one of the allowed values."""
        valid_statuses = {"Pending", "In Progress", "Completed", "Cancelled"}
        if v not in valid_statuses:
            raise ValueError(
                f"Invalid status '{v}'. Must be one of: {', '.join(sorted(valid_statuses))}"
            )
        return v

    @validator("due_date")
    def due_date_must_be_valid_date(cls, v: Optional[date]) -> Optional[date]:
        """Validate that due_date is a valid date object or None."""
        if v is not None and not isinstance(v, date):
            raise ValueError("due_date must be a date object or None")
        return v

    @validator("updated_at")
    def updated_at_must_be_valid_datetime(cls, v: Optional[str]) -> Optional[str]:
        """Validate that updated_at is a valid ISO format string or None."""
        if v is not None:
            try:
                __import__("datetime").datetime.fromisoformat(v)
            except (ValueError, TypeError):
                raise ValueError("updated_at must be a valid ISO format date-time string or None")
        return v

    @validator("completed_at")
    def completed_at_must_be_valid_datetime(cls, v: Optional[str]) -> Optional[str]:
        """Validate that completed_at is a valid ISO format string or None."""
        if v is not None:
            try:
                __import__("datetime").datetime.fromisoformat(v)
            except (ValueError, TypeError):
                raise ValueError("completed_at must be a valid ISO format date-time string or None")
        return v