
from pydantic import BaseModel, Field, EmailStr, ConfigDict


class LeadCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)

    email: EmailStr | None = None

    company: str | None = Field(
        default=None,
        max_length=150
    )

    message: str = Field(
        min_length=10,
        max_length=5000
    )

    source: str = Field(
        default="website",
        max_length=50
    )


class LeadResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: int
    name: str
    email: str | None
    company: str | None
    message: str
    source: str
    status: str
    priority: str
    created_at: str
