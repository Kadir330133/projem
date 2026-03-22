from pydantic import BaseModel
from typing import Optional


class UserCreateRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: str

    company_id: Optional[int] = None
    city_id: Optional[int] = None
    system_id: Optional[int] = None