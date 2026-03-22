from typing import List
from app.core.db import get_db


class ReportRepository:

    @staticmethod
    def get_monthly_attendance_logs(month: int, year: int) -> List[tuple]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT 
                u.id,
                u.full_name,
                u.email,
                u.role,
                u.company_id,
                u.system_id,
                l.action,
                l.logged_at
            FROM attendance_logs l
            JOIN users u ON u.id = l.user_id
            WHERE EXTRACT(MONTH FROM l.logged_at) = %s
              AND EXTRACT(YEAR FROM l.logged_at) = %s
            ORDER BY u.id, l.logged_at
        """, (month, year))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows