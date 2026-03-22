from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.company_module import (
    CompanyModuleAssignRequest,
    CompanyModuleToggleRequest
)
from app.services.company_module_service import (
    assign_module,
    toggle_module,
    get_company_modules,
    get_all_modules
)

router = APIRouter(prefix="/company-modules", tags=["Company Modules"])


@router.get("/modules")
def list_all_modules(
    current_user: dict = Depends(get_current_user)
):
    return get_all_modules(current_user)


@router.post("/")
def assign_company_module(
    payload: CompanyModuleAssignRequest,
    current_user: dict = Depends(get_current_user)
):
    return assign_module(current_user, payload)


@router.patch("/{company_id}/{module_key}")
def toggle_company_module(
    company_id: int,
    module_key: str,
    payload: CompanyModuleToggleRequest,
    current_user: dict = Depends(get_current_user)
):
    return toggle_module(current_user, company_id, module_key, payload)


@router.get("/{company_id}")
def list_company_modules(
    company_id: int,
    current_user: dict = Depends(get_current_user)
):
    return get_company_modules(current_user, company_id)