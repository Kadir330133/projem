from fastapi import HTTPException

from app.repositories.company_module_repository import CompanyModuleRepository


ALLOWED_PLATFORM_ROLES = ["super_admin"]


def _require_super_admin(current_user: dict):
    role = current_user.get("role")
    if role not in ALLOWED_PLATFORM_ROLES:
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")


def assign_module(current_user: dict, payload):
    _require_super_admin(current_user)

    company = CompanyModuleRepository.get_company_by_id(payload.company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")

    module = CompanyModuleRepository.get_module_by_key(payload.module_key)
    if not module:
        raise HTTPException(status_code=404, detail="Modül bulunamadı")

    if not module[4]:
        raise HTTPException(status_code=400, detail="Modül pasif durumda")

    created = CompanyModuleRepository.assign_module_to_company(
        company_id=payload.company_id,
        module_id=module[0]
    )

    return {
        "id": created[0],
        "company_id": created[1],
        "module_id": created[2],
        "is_enabled": created[3],
        "message": "Modül firmaya atandı"
    }


def toggle_module(current_user: dict, company_id: int, module_key: str, payload):
    _require_super_admin(current_user)

    company = CompanyModuleRepository.get_company_by_id(company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")

    module = CompanyModuleRepository.get_module_by_key(module_key)
    if not module:
        raise HTTPException(status_code=404, detail="Modül bulunamadı")

    updated = CompanyModuleRepository.set_company_module_status(
        company_id=company_id,
        module_id=module[0],
        is_enabled=payload.is_enabled
    )

    if not updated:
        raise HTTPException(status_code=404, detail="Firma için modül kaydı bulunamadı")

    return {
        "id": updated[0],
        "company_id": updated[1],
        "module_id": updated[2],
        "is_enabled": updated[3],
        "message": "Modül durumu güncellendi"
    }


def get_company_modules(current_user: dict, company_id: int):
    _require_super_admin(current_user)

    company = CompanyModuleRepository.get_company_by_id(company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")

    rows = CompanyModuleRepository.get_company_modules(company_id)

    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "company_id": row[1],
            "module_id": row[2],
            "module_key": row[3],
            "module_name": row[4],
            "is_enabled": row[5],
            "starts_at": row[6],
            "ends_at": row[7],
            "created_at": row[8]
        })

    return result


def get_all_modules(current_user: dict):
    _require_super_admin(current_user)

    rows = CompanyModuleRepository.get_all_modules()

    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "key": row[1],
            "name": row[2],
            "description": row[3],
            "is_active": row[4],
            "created_at": row[5]
        })

    return result


def check_company_module_access(company_id: int, module_key: str) -> bool:
    return CompanyModuleRepository.is_company_module_enabled(company_id, module_key)