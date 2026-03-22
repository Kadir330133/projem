from pydantic import BaseModel, Field


class MonthlyReportRequest(BaseModel):
    month: int = Field(..., ge=1, le=12)
    year: int = Field(..., ge=2000, le=2100)


class MonthlyUserSummary(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    company_id: int | None = None
    system_id: int | None = None
    total_entries: int
    total_exits: int
    active_days: int


class MonthlyReportResponse(BaseModel):
    month: int
    year: int
    total_users: int
    users: list[MonthlyUserSummary]