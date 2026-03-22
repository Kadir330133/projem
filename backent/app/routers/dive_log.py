from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_roles
from app.schemas.dive_log import DiveLogCreateRequest, DiveLogResponse
from app.services.dive_log_service import create_log, approve_log, get_pending

router = APIRouter(prefix="/dive-logs", tags=["Dive Logs"])


@router.post("/", response_model=DiveLogResponse)
def create(
    payload: DiveLogCreateRequest,
    current_user: dict = Depends(get_current_user),
):
    return create_log(current_user, payload)


@router.post("/{log_id}/approve", response_model=DiveLogResponse)
def approve(
    log_id: int,
    current_user: dict = Depends(require_roles(["manager", "company_admin", "super_admin"])),
):
    return approve_log(current_user, log_id)


@router.get("/pending", response_model=list[DiveLogResponse])
def pending(
    current_user: dict = Depends(require_roles(["manager", "company_admin", "super_admin"])),
):
    return get_pending(current_user)