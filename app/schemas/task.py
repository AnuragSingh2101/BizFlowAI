from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import date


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