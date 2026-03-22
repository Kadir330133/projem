from fastapi import APIRouter, Depends

from app.core.dependencies import require_roles
from app.schemas.cage import CageCreateRequest, CageResponse
from app.services.cage_service import create_cage, get_cages, deactivate_cage

router = APIRouter(prefix="/cages", tags=["Cage"])


@router.post("/", response_model=CageResponse)
def create(
    payload: CageCreateRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return create_cage(current_user, payload)


@router.get("/", response_model=list[CageResponse])
def list_cages(
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return get_cages(current_user)


@router.delete("/{cage_id}")
def delete(
    cage_id: int,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return deactivate_cage(current_user, cage_id)