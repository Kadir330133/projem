from fastapi import HTTPException

from app.repositories.company_repository import CompanyRepository


def list_companies(current_user: dict):
    role = current_user.get("role")

    if role != "super_admin":
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    rows = CompanyRepository.get_all_companies()

    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "name": row[1],
            "is_active": row[2],
            "created_at": row[3]
        })

    return result


def create_company(current_user: dict, payload):
    role = current_user.get("role")

    if role != "super_admin":
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    company_name = payload.name.strip()

    existing = CompanyRepository.get_company_by_name(company_name)
    if existing:
        raise HTTPException(status_code=400, detail="Bu firma zaten mevcut")

    created = CompanyRepository.create_company(company_name)

    return {
        "id": created[0],
        "name": created[1],
        "is_active": created[2],
        "created_at": created[3]
    }


def update_company_status(current_user: dict, company_id: int, payload):
    role = current_user.get("role")

    if role != "super_admin":
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    company = CompanyRepository.get_company_by_id(company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")

    updated = CompanyRepository.update_company_status(
        company_id=company_id,
        is_active=payload.is_active
    )

    return {
        "id": updated[0],
        "name": updated[1],
        "is_active": updated[2],
        "created_at": updated[3]
    }