from dataclasses import dataclass
from datetime import datetime


@dataclass
class EmployeeCard:
    id: int
    user_id: int
    card_uid: str
    card_type: str
    is_active: bool
    created_at: datetime