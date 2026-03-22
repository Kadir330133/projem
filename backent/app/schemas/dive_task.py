from datetime import datetime
from pydantic import BaseModel, Field


class DiveTaskCreateRequest(BaseModel):
    cage_id: int
    assigned_to: int
    title: str | None = Field(default=None, max_length=150)
    description: str | None = None
    due_date: datetime | None = None


class DiveTaskResponse(BaseModel):
    id: int
    system_id: int
    cage_id: int
    assigned_to: int
    assigned_by: int
    title: str | None = None
    description: str | None = None
    status: str
    due_date: datetime | None = None
    created_at: datetime