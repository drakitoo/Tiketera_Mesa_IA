from datetime import datetime

from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import Field
from pydantic import field_validator


class CreateTicketRequest(BaseModel):

    title: str = Field(
        min_length=1,
        max_length=200
    )

    description: str = Field(
        min_length=1
    )

    priority_id: int = Field(
        gt=0
    )

    category_id: int = Field(
        gt=0
    )

    @field_validator("title", "description")
    @classmethod
    def validate_not_empty(cls, value: str) -> str:

        value = value.strip()

        if not value:
            raise ValueError(
                "Field cannot be empty"
            )

        return value


class TicketResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: int
    code: str
    title: str
    description: str

    status_id: int
    priority_id: int
    category_id: int

    created_by: int
    assigned_to: int | None

    created_at: datetime
    updated_at: datetime

    resolved_at: datetime | None
    closed_at: datetime | None