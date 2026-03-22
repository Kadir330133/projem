from typing import List, Optional
from app.core.db import get_db


class DiveLogRepository:

    @staticmethod
    def create_log(task_id, cage_id, diver_id, notes, mortality_count):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO dive_logs (task_id, cage_id, diver_id, notes, mortality_count, status)
            VALUES (%s, %s, %s, %s, %s, 'pending')
            RETURNING id, task_id, cage_id, diver_id, notes, mortality_count, status, approved_by, approved_at, created_at
        """, (task_id, cage_id, diver_id, notes, mortality_count))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_task(task_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("SELECT * FROM dive_tasks WHERE id = %s", (task_id,))
        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_log_by_id(log_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("SELECT * FROM dive_logs WHERE id = %s", (log_id,))
        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def approve_log(log_id: int, manager_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            UPDATE dive_logs
            SET status = 'approved',
                approved_by = %s,
                approved_at = NOW()
            WHERE id = %s
            RETURNING id, task_id, cage_id, diver_id, notes, mortality_count, status, approved_by, approved_at, created_at
        """, (manager_id, log_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_pending_by_system(system_id: int) -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT dl.*
            FROM dive_logs dl
            JOIN dive_tasks dt ON dl.task_id = dt.id
            WHERE dt.system_id = %s AND dl.status = 'pending'
            ORDER BY dl.created_at DESC
        """, (system_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows