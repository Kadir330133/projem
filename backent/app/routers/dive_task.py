from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_roles
from app.schemas.dive_task import DiveTaskCreateRequest, DiveTaskResponse
from app.services.dive_task_service import create_task, get_my_tasks, get_system_tasks

router = APIRouter(prefix="/tasks", tags=["Dive Tasks"])


@router.post("/", response_model=DiveTaskResponse)
def create(
    payload: DiveTaskCreateRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "city_manager", "manager"])),
):
    return create_task(current_user, payload)


@router.get("/me", response_model=list[DiveTaskResponse])
def my_tasks(
    current_user: dict = Depends(get_current_user),
):
    return get_my_tasks(current_user)


@router.get("/system", response_model=list[DiveTaskResponse])
def system_tasks(
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "city_manager", "manager"])),
):
    return get_system_tasks(current_user)