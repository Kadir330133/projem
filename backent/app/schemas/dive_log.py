from datetime import datetime
from pydantic import BaseModel


class DiveLogCreateRequest(BaseModel):
    task_id: int
    notes: str | None = None
    mortality_count: int | None = 0


class DiveLogResponse(BaseModel):
    id: int
    task_id: int
    cage_id: int
    diver_id: int
    notes: str | None = None
    mortality_count: int
    status: str
    approved_by: int | None = None
    approved_at: datetime | None = None
    created_at: datetime