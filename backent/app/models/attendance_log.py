from dataclasses import dataclass
from datetime import datetime


@dataclass
class AttendanceLog:
    id: int
    user_id: int
    card_uid: str
    action: str
    device_name: str | None
    company_id: int | None
    system_id: int | None
    logged_at: datetime