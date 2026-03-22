from datetime import datetime
from pydantic import BaseModel, Field


class CageCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    code: str = Field(..., min_length=1, max_length=50)
    system_id: int


class CageResponse(BaseModel):
    id: int
    name: str
    code: str
    system_id: int
    is_active: bool
    created_at: datetime


class CageListItem(BaseModel):
    id: int
    name: str
    code: str
    system_id: int
    is_active: bool
    created_at: datetime


class MessageResponse(BaseModel):
    message: str