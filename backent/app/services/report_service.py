from collections import defaultdict
from io import BytesIO

from fastapi import HTTPException
from openpyxl import Workbook
from openpyxl.utils import get_column_letter

from app.repositories.report_repository import ReportRepository
from app.schemas.report import (
    MonthlyReportRequest,
    MonthlyReportResponse,
    MonthlyUserSummary,
)


def get_monthly_report(current_user: dict, payload: MonthlyReportRequest) -> MonthlyReportResponse:
    rows = ReportRepository.get_monthly_attendance_logs(payload.month, payload.year)

    if not rows:
        raise HTTPException(status_code=404, detail="Bu ay için veri bulunamadı")

    role = current_user.get("role")
    company_id = current_user.get("company_id")
    system_id = current_user.get("system_id")

    filtered_rows = []

    for row in rows:
        row_company_id = row[4]
        row_system_id = row[5]

        if role == "super_admin":
            filtered_rows.append(row)

        elif role == "company_admin":
            if row_company_id == company_id:
                filtered_rows.append(row)

        elif role == "manager":
            if row_system_id == system_id:
                filtered_rows.append(row)

    if not filtered_rows:
        raise HTTPException(status_code=403, detail="Bu raporu görme yetkiniz yok")

    users_data = defaultdict(lambda: {
        "full_name": "",
        "email": "",
        "role": "",
        "company_id": None,
        "system_id": None,
        "entries": 0,
        "exits": 0,
        "days": set(),
    })

    for row in filtered_rows:
        user_id = row[0]
        action = row[6]
        logged_at = row[7]

        users_data[user_id]["full_name"] = row[1]
        users_data[user_id]["email"] = row[2]
        users_data[user_id]["role"] = row[3]
        users_data[user_id]["company_id"] = row[4]
        users_data[user_id]["system_id"] = row[5]

        if action == "entry":
            users_data[user_id]["entries"] += 1
        elif action == "exit":
            users_data[user_id]["exits"] += 1

        users_data[user_id]["days"].add(logged_at.date())

    users_summary = []

    for user_id, data in users_data.items():
        users_summary.append(
            MonthlyUserSummary(
                user_id=user_id,
                full_name=data["full_name"],
                email=data["email"],
                role=data["role"],
                company_id=data["company_id"],
                system_id=data["system_id"],
                total_entries=data["entries"],
                total_exits=data["exits"],
                active_days=len(data["days"]),
            )
        )

    return MonthlyReportResponse(
        month=payload.month,
        year=payload.year,
        total_users=len(users_summary),
        users=users_summary,
    )


def export_monthly_report_excel(current_user: dict, payload: MonthlyReportRequest) -> BytesIO:
    report = get_monthly_report(current_user, payload)

    wb = Workbook()
    ws = wb.active
    ws.title = f"{payload.year}-{payload.month:02d}"

    headers = [
        "User ID",
        "Ad Soyad",
        "Email",
        "Rol",
        "Firma ID",
        "Sistem ID",
        "Toplam Giriş",
        "Toplam Çıkış",
        "Aktif Gün",
    ]

    ws.append(headers)

    for user in report.users:
        ws.append([
            user.user_id,
            user.full_name,
            user.email,
            user.role,
            user.company_id,
            user.system_id,
            user.total_entries,
            user.total_exits,
            user.active_days,
        ])

    for column_cells in ws.columns:
        max_length = 0
        column_index = column_cells[0].column
        column_letter = get_column_letter(column_index)

        for cell in column_cells:
            cell_value = "" if cell.value is None else str(cell.value)
            if len(cell_value) > max_length:
                max_length = len(cell_value)

        ws.column_dimensions[column_letter].width = max_length + 2

    output = BytesIO()
    wb.save(output)
    output.seek(0)
    return output