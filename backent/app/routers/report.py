from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.core.dependencies import require_roles
from app.schemas.report import MonthlyReportRequest, MonthlyReportResponse
from app.services.report_service import (
    export_monthly_report_excel,
    get_monthly_report,
)

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.post(
    "/monthly-attendance-summary",
    response_model=MonthlyReportResponse,
)
def monthly_attendance_summary(
    payload: MonthlyReportRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    return get_monthly_report(current_user, payload)


@router.post("/monthly-attendance-excel")
def monthly_attendance_excel(
    payload: MonthlyReportRequest,
    current_user: dict = Depends(require_roles(["super_admin", "company_admin", "manager"])),
):
    output = export_monthly_report_excel(current_user, payload)

    filename = f"monthly_attendance_{payload.year}_{payload.month:02d}.xlsx"

    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
    )