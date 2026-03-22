from fastapi import HTTPException

from app.repositories.dive_log_repository import DiveLogRepository
from app.schemas.dive_log import DiveLogResponse


def _build_response(row) -> DiveLogResponse:
    return DiveLogResponse(
        id=row[0],
        task_id=row[1],
        cage_id=row[2],
        diver_id=row[3],
        notes=row[4],
        mortality_count=row[5],
        status=row[6],
        approved_by=row[7],
        approved_at=row[8],
        created_at=row[9],
    )


def create_log(current_user: dict, payload):
    if current_user.get("role") != "diver":
        raise HTTPException(status_code=403, detail="Sadece diver log girebilir")

    task = DiveLogRepository.get_task(payload.task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task bulunamadı")

    if task[3] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Bu görev size ait değil")

    created = DiveLogRepository.create_log(
        task_id=payload.task_id,
        cage_id=task[2],
        diver_id=current_user["id"],
        notes=payload.notes,
        mortality_count=payload.mortality_count or 0,
    )

    return _build_response(created)


def approve_log(current_user: dict, log_id: int):
    if current_user.get("role") not in ["manager", "company_admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Yetkiniz yok")

    log = DiveLogRepository.get_log_by_id(log_id)
    if not log:
        raise HTTPException(status_code=404, detail="Log bulunamadı")

    approved = DiveLogRepository.approve_log(log_id, current_user["id"])

    # 🔥 BURASI KRİTİK
    # Burada production güncellenecek (sonraki modülde bağlayacağız)

    return _build_response(approved)


def get_pending(current_user: dict):
    if current_user.get("role") not in ["manager", "company_admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Yetkiniz yok")

    rows = DiveLogRepository.get_pending_by_system(current_user["system_id"])
    return [_build_response(r) for r in rows]