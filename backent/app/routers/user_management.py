from fastapi import APIRouter, Depends

from app.core.dependencies import require_roles, get_current_user
from app.schemas.user_management import UserCreateRequest
from app.services.user_management_service import create_user, get_users

router = APIRouter(prefix="/users", tags=["User Management"])


@router.post("/")
def create(
    payload: UserCreateRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"]))
):
    return create_user(current_user, payload)


@router.get("/")
def list_users(
    current_user: dict = Depends(get_current_user)
):
    return get_users(current_user)