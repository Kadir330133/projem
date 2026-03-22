from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_roles
from app.schemas.auth import (
    AdminResetPasswordRequest,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.services.auth_service import (
    admin_reset_password,
    change_password,
    get_current_user_profile,
    login_user,
    reset_password,
    start_forgot_password,
)

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    return login_user(payload)


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return get_current_user_profile(current_user["id"])


@router.post("/change-password")
def change_user_password(
    payload: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user),
):
    return change_password(current_user["id"], payload)


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    return start_forgot_password(payload)


@router.post("/reset-password")
def reset_user_password(payload: ResetPasswordRequest):
    return reset_password(payload)


@router.post("/admin-reset-password")
def admin_reset_user_password(
    payload: AdminResetPasswordRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin"])),
):
    return admin_reset_password(current_user, payload)