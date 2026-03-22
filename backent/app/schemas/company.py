from pydantic import BaseModel, Field


class CompanyCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)


class CompanyStatusUpdateRequest(BaseModel):
    is_active: bool