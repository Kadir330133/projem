from fastapi import HTTPException

from app.repositories.attendance_repository import AttendanceRepository
from app.schemas.attendance import (
    AttendanceLogResponse,
    AttendanceScanRequest,
    AttendanceStatusResponse,
    EmployeeCardAssignRequest,
    EmployeeCardResponse,
    LiveAttendanceItem,
)


def _build_card_response(row) -> EmployeeCardResponse:
    return EmployeeCardResponse(
        id=row[0],
        user_id=row[1],
        card_uid=row[2],
        card_type=row[3],
        is_active=row[4],
        created_at=row[5],
    )


def _build_log_response(row) -> AttendanceLogResponse:
    return AttendanceLogResponse(
        id=row[0],
        user_id=row[1],
        card_uid=row[2],
        action=row[3],
        device_name=row[4],
        company_id=row[5],
        system_id=row[6],
        logged_at=row[7],
    )


def _check_card_assign_permission(current_user: dict, target_user_row):
    current_role = current_user.get("role")
    current_company_id = current_user.get("company_id")
    current_system_id = current_user.get("system_id")

    target_company_id = target_user_row[1]
    target_system_id = target_user_row[3]

    if current_role == "super_admin":
        return

    if current_role == "company_admin":
        if current_company_id != target_company_id:
            raise HTTPException(
                status_code=403,
                detail="Bu kullanıcı için kart tanımlama yetkiniz yok",
            )
        return

    if current_role == "manager":
        if current_system_id != target_system_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi sisteminizdeki personele kart tanımlayabilirsiniz",
            )
        return

    raise HTTPException(
        status_code=403,
        detail="Bu işlem için yetkiniz yok",
    )


def assign_employee_card(
    current_user: dict,
    payload: EmployeeCardAssignRequest,
) -> EmployeeCardResponse:
    target_user = AttendanceRepository.get_user_by_id(payload.target_user_id)

    if not target_user:
        raise HTTPException(status_code=404, detail="Hedef kullanıcı bulunamadı")

    if not target_user[8]:
        raise HTTPException(status_code=403, detail="Hedef kullanıcı pasif durumda")

    existing_card = AttendanceRepository.get_card_by_uid(payload.card_uid.strip())
    if existing_card:
        raise HTTPException(
            status_code=400,
            detail="Bu kart başka bir kullanıcıya atanmış durumda",
        )

    _check_card_assign_permission(current_user, target_user)

    AttendanceRepository.deactivate_existing_cards(payload.target_user_id)

    created_card = AttendanceRepository.create_card(
        user_id=payload.target_user_id,
        card_uid=payload.card_uid.strip(),
        card_type=payload.card_type.strip(),
    )

    return _build_card_response(created_card)


def _check_scan_permission(current_user: dict, target_user_row):
    current_role = current_user.get("role")
    current_company_id = current_user.get("company_id")
    current_system_id = current_user.get("system_id")

    target_company_id = target_user_row[1]
    target_system_id = target_user_row[3]

    if current_role == "super_admin":
        return

    if current_role == "company_admin":
        if current_company_id != target_company_id:
            raise HTTPException(
                status_code=403,
                detail="Bu personel için okutma yetkiniz yok",
            )
        return

    if current_role == "manager":
        if current_system_id != target_system_id:
            raise HTTPException(
                status_code=403,
                detail="Sadece kendi sisteminizdeki personel için okutma yapabilirsiniz",
            )
        return

    raise HTTPException(
        status_code=403,
        detail="Bu işlem için yetkiniz yok",
    )


def scan_attendance_card(
    current_user: dict,
    payload: AttendanceScanRequest,
) -> AttendanceLogResponse:
    clean_uid = payload.card_uid.strip()
    clean_action = payload.action.strip().lower()
    clean_device_name = payload.device_name.strip() if payload.device_name else None

    if clean_action not in ["entry", "exit"]:
        raise HTTPException(
            status_code=400,
            detail="Geçersiz işlem türü. Sadece 'entry' veya 'exit' kullanılabilir",
        )

    card = AttendanceRepository.get_card_by_uid(clean_uid)
    if not card:
        raise HTTPException(status_code=404, detail="Kart bulunamadı veya aktif değil")

    user = AttendanceRepository.get_user_by_id(card[1])
    if not user:
        raise HTTPException(status_code=404, detail="Kart sahibi kullanıcı bulunamadı")

    if not user[8]:
        raise HTTPException(status_code=403, detail="Kart sahibi kullanıcı pasif durumda")

    _check_scan_permission(current_user, user)

    created_log = AttendanceRepository.create_log(
        user_id=user[0],
        card_uid=clean_uid,
        action=clean_action,
        device_name=clean_device_name,
        company_id=user[1],
        system_id=user[3],
    )

    return _build_log_response(created_log)


def get_my_attendance_status(current_user: dict) -> AttendanceStatusResponse:
    user = AttendanceRepository.get_user_by_id(current_user["id"])
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")

    last_log = AttendanceRepository.get_last_log(current_user["id"])

    if not last_log:
        return AttendanceStatusResponse(
            user_id=user[0],
            full_name=user[4],
            email=user[5],
            role=user[7],
            company_id=user[1],
            system_id=user[3],
            last_action=None,
            last_logged_at=None,
            current_status="outside",
        )

    current_status = "inside" if last_log[3] == "entry" else "outside"

    return AttendanceStatusResponse(
        user_id=user[0],
        full_name=user[4],
        email=user[5],
        role=user[7],
        company_id=user[1],
        system_id=user[3],
        last_action=last_log[3],
        last_logged_at=last_log[7],
        current_status=current_status,
    )


def get_my_attendance_logs(current_user: dict) -> list[AttendanceLogResponse]:
    logs = AttendanceRepository.get_logs_by_user(current_user["id"])
    return [_build_log_response(log) for log in logs]


def get_live_attendance(current_user: dict) -> list[LiveAttendanceItem]:
    rows = AttendanceRepository.get_live_attendance()

    current_role = current_user.get("role")
    current_company_id = current_user.get("company_id")
    current_system_id = current_user.get("system_id")

    filtered_rows = []

    for row in rows:
        row_company_id = row[4]
        row_system_id = row[5]

        if current_role == "super_admin":
            filtered_rows.append(row)

        elif current_role == "company_admin":
            if row_company_id == current_company_id:
                filtered_rows.append(row)

        elif current_role == "manager":
            if row_system_id == current_system_id:
                filtered_rows.append(row)

    result = []

    for row in filtered_rows:
        last_action = row[6]
        current_status = "inside" if last_action == "entry" else "outside"

        result.append(
            LiveAttendanceItem(
                user_id=row[0],
                full_name=row[1],
                email=row[2],
                role=row[3],
                company_id=row[4],
                system_id=row[5],
                current_status=current_status,
                last_action=row[6],
                last_logged_at=row[7],
            )
        )

    return result