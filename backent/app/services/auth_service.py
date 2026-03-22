from fastapi import HTTPException

from app.core.security import (
    create_access_token,
    create_password_reset_token,
    hash_password,
    verify_password,
    verify_password_reset_token,
)
from app.repositories.auth_repository import (
    get_user_by_email,
    get_user_by_id,
    update_user_password,
)
from app.schemas.auth import (
    AdminResetPasswordRequest,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    PasswordResetStartResponse,
    ResetPasswordRequest,
    TokenResponse,
    UserAuthResponse,
)


def _build_user_response(user_row) -> UserAuthResponse:
    return UserAuthResponse(
        id=user_row[0],
        company_id=user_row[1],
        city_id=user_row[2],
        system_id=user_row[3],
        full_name=user_row[4],
        email=user_row[5],
        role=user_row[7],
        is_active=user_row[8],
    )


def login_user(payload: LoginRequest) -> TokenResponse:
    clean_email = payload.email.strip().lower()
    clean_password = payload.password.strip()

    if not clean_email:
        raise HTTPException(status_code=400, detail="Email boş olamaz")

    if not clean_password:
        raise HTTPException(status_code=400, detail="Şifre boş olamaz")

    user = get_user_by_email(clean_email)

    if not user:
        raise HTTPException(status_code=401, detail="Email veya şifre hatalı")

    db_password = user[6]

    if not verify_password(clean_password, db_password):
        raise HTTPException(status_code=401, detail="Email veya şifre hatalı")

    if not user[8]:
        raise HTTPException(status_code=403, detail="Kullanıcı pasif durumda")

    token_data = {
        "sub": str(user[0]),
        "email": user[5],
        "role": user[7],
        "company_id": user[1],
        "city_id": user[2],
        "system_id": user[3],
    }

    access_token = create_access_token(token_data)
    user_response = _build_user_response(user)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_response,
    )


def get_current_user_profile(user_id: int) -> UserAuthResponse:
    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")

    if not user[8]:
        raise HTTPException(status_code=403, detail="Kullanıcı pasif durumda")

    return _build_user_response(user)


def change_password(current_user_id: int, payload: ChangePasswordRequest):
    user = get_user_by_id(current_user_id)

    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")

    if not user[8]:
        raise HTTPException(status_code=403, detail="Kullanıcı pasif durumda")

    if not verify_password(payload.current_password.strip(), user[6]):
        raise HTTPException(status_code=400, detail="Mevcut şifre hatalı")

    new_hashed_password = hash_password(payload.new_password.strip())
    updated = update_user_password(current_user_id, new_hashed_password)

    if not updated:
        raise HTTPException(status_code=500, detail="Şifre güncellenemedi")

    return {"message": "Şifre başarıyla güncellendi"}


def start_forgot_password(payload: ForgotPasswordRequest) -> PasswordResetStartResponse:
    user = get_user_by_email(payload.email.strip().lower())

    if not user:
        return PasswordResetStartResponse(
            message="Eğer bu email sistemde kayıtlıysa şifre sıfırlama işlemi başlatıldı."
        )

    if not user[8]:
        return PasswordResetStartResponse(
            message="Eğer bu email sistemde kayıtlıysa şifre sıfırlama işlemi başlatıldı."
        )

    reset_token = create_password_reset_token(user[0])

    return PasswordResetStartResponse(
        message="Şifre sıfırlama işlemi başlatıldı.",
        reset_token=reset_token,
    )


def reset_password(payload: ResetPasswordRequest):
    user_id = verify_password_reset_token(payload.token)

    if not user_id:
        raise HTTPException(status_code=400, detail="Geçersiz veya süresi dolmuş reset token")

    user = get_user_by_id(user_id)

    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")

    if not user[8]:
        raise HTTPException(status_code=403, detail="Kullanıcı pasif durumda")

    new_hashed_password = hash_password(payload.new_password.strip())
    updated = update_user_password(user_id, new_hashed_password)

    if not updated:
        raise HTTPException(status_code=500, detail="Şifre güncellenemedi")

    return {"message": "Şifre başarıyla sıfırlandı"}


def admin_reset_password(current_user: dict, payload: AdminResetPasswordRequest):
    target_user = get_user_by_id(payload.target_user_id)

    if not target_user:
        raise HTTPException(status_code=404, detail="Hedef kullanıcı bulunamadı")

    if not target_user[8]:
        raise HTTPException(status_code=403, detail="Hedef kullanıcı pasif durumda")

    current_role = current_user.get("role")
    current_user_id = int(current_user.get("id"))
    current_company_id = current_user.get("company_id")

    target_user_id = target_user[0]
    target_company_id = target_user[1]

    if current_role == "super_admin":
        pass
    elif current_role == "company_admin":
        if current_company_id != target_company_id:
            raise HTTPException(
                status_code=403,
                detail="Bu kullanıcı üzerinde işlem yapma yetkiniz yok",
            )
    elif current_role == "manager":
        raise HTTPException(
            status_code=403,
            detail="Manager reset yetkisi için ekip bağı henüz tanımlı değil",
        )
    else:
        raise HTTPException(
            status_code=403,
            detail="Bu işlem için yetkiniz yok",
        )

    if current_user_id == target_user_id and current_role != "super_admin":
        raise HTTPException(
            status_code=400,
            detail="Kendi şifrenizi bu endpoint ile sıfırlayamazsınız",
        )

    new_hashed_password = hash_password(payload.new_password.strip())
    updated = update_user_password(target_user_id, new_hashed_password)

    if not updated:
        raise HTTPException(status_code=500, detail="Şifre güncellenemedi")

    return {"message": "Kullanıcı şifresi başarıyla sıfırlandı"}