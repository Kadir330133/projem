from fastapi import HTTPException

from app.services.company_module_service import check_company_module_access


def require_company_module(current_user: dict, module_key: str):
    role = current_user.get("role")

    if role == "super_admin":
        return True

    company_id = current_user.get("company_id")
    if not company_id:
        raise HTTPException(status_code=403, detail="Firma scope bulunamadı")

    has_access = check_company_module_access(company_id, module_key)

    if not has_access:
        raise HTTPException(
            status_code=403,
            detail=f"Bu firma {module_key} modülünü kullanamıyor"
        )

    return True