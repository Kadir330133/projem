from fastapi import HTTPException

from app.repositories.dive_task_repository import DiveTaskRepository
from app.schemas.dive_task import DiveTaskResponse


def _build_task_response(row) -> DiveTaskResponse:
    return DiveTaskResponse(
        id=row[0],
        system_id=row[1],
        cage_id=row[2],
        assigned_to=row[3],
        assigned_by=row[4],
        title=row[5],
        description=row[6],
        status=row[7],
        due_date=row[8],
        created_at=row[9],
    )


def _get_scope_from_system(system_id: int) -> dict:
    scope_row = DiveTaskRepository.get_system_city_and_company(system_id)

    if not scope_row:
        raise HTTPException(status_code=404, detail="Sistem bulunamadı")

    return {
        "system_id": scope_row[0],
        "city_id": scope_row[1],
        "region_id": scope_row[2],
        "company_id": scope_row[3],
    }


def _check_assignment_permission(current_user: dict, target_user_row, target_cage_row):
    current_role = current_user.get("role")
    current_company_id = current_user.get("company_id")
    current_city_id = current_user.get("city_id")
    current_system_id = current_user.get("system_id")

    target_user_company_id = target_user_row[1]
    target_user_city_id = target_user_row[2]
    target_user_system_id = target_user_row[3]
    target_user_role = target_user_row[7]
    target_user_is_active = target_user_row[8]

    target_cage_system_id = target_cage_row[3]
    target_cage_is_active = target_cage_row[4]

    if not target_user_is_active:
        raise HTTPException(status_code=403, detail="Hedef kullanıcı pasif durumda")

    if target_user_role != "diver":
        raise HTTPException(status_code=400, detail="Görev sadece diver rolüne atanabilir")

    if not target_cage_is_active:
        raise HTTPException(status_code=403, detail="Seçilen kafes pasif durumda")

    cage_scope = _get_scope_from_system(target_cage_system_id)

    if current_role == "super_admin":
        if target_user_system_id != target_cage_system_id:
            raise HTTPException(
                status_code=400,
                detail="Diver ve cage aynı system içinde olmalıdır",
            )
        return

    if current_role == "company_admin":
        if current_company_id != target_user_company_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi firmanızdaki diverlara görev atayabilirsiniz",
            )

        if current_company_id != cage_scope["company_id"]:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi firmanızdaki kafeslere görev atayabilirsiniz",
            )

        if target_user_system_id != target_cage_system_id:
            raise HTTPException(
                status_code=400,
                detail="Diver ve cage aynı system içinde olmalıdır",
            )
        return

    if current_role == "city_manager":
        if current_city_id != target_user_city_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi şehrinizdeki diverlara görev atayabilirsiniz",
            )

        if current_city_id != cage_scope["city_id"]:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi şehrinizdeki kafeslere görev atayabilirsiniz",
            )

        if target_user_system_id != target_cage_system_id:
            raise HTTPException(
                status_code=400,
                detail="Diver ve cage aynı system içinde olmalıdır",
            )
        return

    if current_role == "manager":
        if current_system_id != target_user_system_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi sisteminizdeki diverlara görev atayabilirsiniz",
            )

        if current_system_id != target_cage_system_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi sisteminizdeki kafeslere görev atayabilirsiniz",
            )

        return

    raise HTTPException(
        status_code=403,
        detail="Bu işlem için yetkiniz yok",
    )


def create_task(current_user: dict, payload) -> DiveTaskResponse:
    target_user = DiveTaskRepository.get_user_by_id(payload.assigned_to)
    if not target_user:
        raise HTTPException(status_code=404, detail="Hedef kullanıcı bulunamadı")

    target_cage = DiveTaskRepository.get_cage_by_id(payload.cage_id)
    if not target_cage:
        raise HTTPException(status_code=404, detail="Kafes bulunamadı")

    _check_assignment_permission(current_user, target_user, target_cage)

    created = DiveTaskRepository.create_task(
        system_id=target_cage[3],
        cage_id=payload.cage_id,
        assigned_to=payload.assigned_to,
        assigned_by=current_user.get("id"),
        title=payload.title.strip() if payload.title else None,
        description=payload.description.strip() if payload.description else None,
        due_date=payload.due_date,
    )

    return _build_task_response(created)


def get_my_tasks(current_user: dict) -> list[DiveTaskResponse]:
    rows = DiveTaskRepository.get_tasks_by_user(current_user["id"])
    return [_build_task_response(row) for row in rows]


def get_system_tasks(current_user: dict) -> list[DiveTaskResponse]:
    current_role = current_user.get("role")
    current_system_id = current_user.get("system_id")

    if current_role not in ["super_admin", "company_admin", "city_manager", "manager"]:
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")

    if current_role == "super_admin":
        if not current_system_id:
            raise HTTPException(status_code=400, detail="Sistem bilgisi yok")

        rows = DiveTaskRepository.get_tasks_by_system(current_system_id)
        return [_build_task_response(row) for row in rows]

    if not current_system_id:
        raise HTTPException(status_code=400, detail="Sistem bilgisi yok")

    rows = DiveTaskRepository.get_tasks_by_system(current_system_id)
    return [_build_task_response(row) for row in rows]