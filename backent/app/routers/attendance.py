from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_roles
from app.schemas.attendance import (
    AttendanceLogResponse,
    AttendanceScanRequest,
    AttendanceStatusResponse,
    EmployeeCardAssignRequest,
    EmployeeCardResponse,
    LiveAttendanceItem,
)
from app.services.attendance_service import (
    assign_employee_card,
    get_live_attendance,
    get_my_attendance_logs,
    get_my_attendance_status,
    scan_attendance_card,
)

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post(
    "/assign-card",
    response_model=EmployeeCardResponse,
)
def assign_card(
    payload: EmployeeCardAssignRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return assign_employee_card(current_user, payload)


@router.post(
    "/scan",
    response_model=AttendanceLogResponse,
)
def scan_card(
    payload: AttendanceScanRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return scan_attendance_card(current_user, payload)


@router.get(
    "/me/status",
    response_model=AttendanceStatusResponse,
)
def my_attendance_status(
    current_user: dict = Depends(get_current_user),
):
    return get_my_attendance_status(current_user)


@router.get(
    "/me/logs",
    response_model=list[AttendanceLogResponse],
)
def my_attendance_logs(
    current_user: dict = Depends(get_current_user),
):
    return get_my_attendance_logs(current_user)


@router.get(
    "/live",
    response_model=list[LiveAttendanceItem],
)
def live_attendance(
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return get_live_attendance(current_user)