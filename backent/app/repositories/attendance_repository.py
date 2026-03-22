from typing import Optional, List
from app.core.db import get_db


class AttendanceRepository:

    @staticmethod
    def get_card_by_uid(card_uid: str) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM employee_cards
            WHERE card_uid = %s AND is_active = TRUE
        """, (card_uid,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def create_card(user_id: int, card_uid: str, card_type: str) -> dict:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO employee_cards (user_id, card_uid, card_type, is_active)
            VALUES (%s, %s, %s, TRUE)
            RETURNING id, user_id, card_uid, card_type, is_active, created_at
        """, (user_id, card_uid, card_type))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def deactivate_existing_cards(user_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            UPDATE employee_cards
            SET is_active = FALSE
            WHERE user_id = %s
        """, (user_id,))

        conn.commit()
        cur.close()
        conn.close()

    @staticmethod
    def get_user_by_id(user_id: int) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM users WHERE id = %s
        """, (user_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_last_log(user_id: int) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM attendance_logs
            WHERE user_id = %s
            ORDER BY logged_at DESC
            LIMIT 1
        """, (user_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def create_log(
        user_id: int,
        card_uid: str,
        action: str,
        device_name: Optional[str],
        company_id: Optional[int],
        system_id: Optional[int]
    ) -> dict:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO attendance_logs (
                user_id,
                card_uid,
                action,
                device_name,
                company_id,
                system_id
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id, user_id, card_uid, action, device_name, company_id, system_id, logged_at
        """, (user_id, card_uid, action, device_name, company_id, system_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_logs_by_user(user_id: int) -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM attendance_logs
            WHERE user_id = %s
            ORDER BY logged_at DESC
        """, (user_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def get_live_attendance() -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT DISTINCT ON (u.id)
                u.id,
                u.full_name,
                u.email,
                u.role,
                u.company_id,
                u.system_id,
                l.action,
                l.logged_at
            FROM users u
            LEFT JOIN attendance_logs l ON u.id = l.user_id
            ORDER BY u.id, l.logged_at DESC
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows