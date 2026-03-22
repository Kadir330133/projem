from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.security import decode_token

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    token = credentials.credentials
    payload = decode_token(token)

    if not payload:
        raise HTTPException(status_code=401, detail="Geçersiz veya süresi dolmuş token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token içinde kullanıcı bilgisi yok")

    return {
        "id": int(user_id),
        "email": payload.get("email"),
        "role": payload.get("role"),
        "company_id": payload.get("company_id"),
        "city_id": payload.get("city_id"),
        "system_id": payload.get("system_id"),
    }


def require_roles(allowed_roles: list[str]):
    def role_checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")
        return current_user

    return role_checker