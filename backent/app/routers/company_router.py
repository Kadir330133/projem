from fastapi import APIRouter, Depends

from app.core.dependencies import require_roles
from app.schemas.company import CompanyCreateRequest, CompanyStatusUpdateRequest
from app.services.company_service import (
    list_companies,
    create_company,
    update_company_status
)

router = APIRouter(prefix="/companies", tags=["Companies"])


@router.get("/")
def get_companies(
    current_user: dict = Depends(require_roles(["super_admin"]))
):
    return list_companies(current_user)


@router.post("/")
def add_company(
    payload: CompanyCreateRequest,
    current_user: dict = Depends(require_roles(["super_admin"]))
):
    return create_company(current_user, payload)


@router.patch("/{company_id}/status")
def change_company_status(
    company_id: int,
    payload: CompanyStatusUpdateRequest,
    current_user: dict = Depends(require_roles(["super_admin"]))
):
    return update_company_status(current_user, company_id, payload)