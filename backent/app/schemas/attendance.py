from datetime import datetime
from pydantic import BaseModel, Field


class EmployeeCardAssignRequest(BaseModel):
    target_user_id: int
    card_uid: str = Field(..., min_length=1, max_length=255)
    card_type: str = Field(default="nfc_identity", min_length=1, max_length=100)


class EmployeeCardResponse(BaseModel):
    id: int
    user_id: int
    card_uid: str
    card_type: str
    is_active: bool
    created_at: datetime


class AttendanceScanRequest(BaseModel):
    card_uid: str = Field(..., min_length=1, max_length=255)
    action: str = Field(..., min_length=1, max_length=20)
    device_name: str | None = Field(default=None, max_length=255)


class AttendanceLogResponse(BaseModel):
    id: int
    user_id: int
    card_uid: str
    action: str
    device_name: str | None = None
    company_id: int | None = None
    system_id: int | None = None
    logged_at: datetime


class AttendanceStatusResponse(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    company_id: int | None = None
    system_id: int | None = None
    last_action: str | None = None
    last_logged_at: datetime | None = None
    current_status: str


class MyAttendanceFilterRequest(BaseModel):
    month: int | None = Field(default=None, ge=1, le=12)
    year: int | None = Field(default=None, ge=2000, le=2100)


class LiveAttendanceItem(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    company_id: int | None = None
    system_id: int | None = None
    current_status: str
    last_action: str | None = None
    last_logged_at: datetime | None = None


class MessageResponse(BaseModel):
    message: str