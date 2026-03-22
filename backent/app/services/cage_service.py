from fastapi import HTTPException

from app.repositories.cage_repository import CageRepository
from app.schemas.cage import CageResponse


def _build_cage_response(row) -> CageResponse:
    return CageResponse(
        id=row[0],
        name=row[1],
        code=row[2],
        system_id=row[3],
        is_active=row[4],
        created_at=row[5],
    )


def create_cage(current_user: dict, payload):
    role = current_user.get("role")

    if role not in ["super_admin", "company_admin", "manager"]:
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    existing = CageRepository.get_cage_by_code(payload.code.strip())
    if existing:
        raise HTTPException(status_code=400, detail="Bu cage code zaten kullanılıyor")

    created = CageRepository.create_cage(
        name=payload.name.strip(),
        code=payload.code.strip(),
        system_id=payload.system_id,
    )

    return _build_cage_response(created)


def get_cages(current_user: dict):
    role = current_user.get("role")
    system_id = current_user.get("system_id")

    if role == "super_admin":
        rows = CageRepository.get_all_cages()

    elif role in ["company_admin", "manager"]:
        if not system_id:
            raise HTTPException(status_code=400, detail="Sistem bilgisi yok")

        rows = CageRepository.get_cages_by_system(system_id)

    else:
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    return [_build_cage_response(row) for row in rows]


def deactivate_cage(current_user: dict, cage_id: int):
    role = current_user.get("role")

    if role not in ["super_admin", "company_admin", "manager"]:
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    CageRepository.deactivate_cage(cage_id)

    return {"message": "Kafes pasif yapıldı"}