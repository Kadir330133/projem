from pydantic import BaseModel, Field


class CompanyModuleAssignRequest(BaseModel):
    company_id: int = Field(..., gt=0)
    module_key: str = Field(..., min_length=1, max_length=50)


class CompanyModuleToggleRequest(BaseModel):
    is_enabled: bool