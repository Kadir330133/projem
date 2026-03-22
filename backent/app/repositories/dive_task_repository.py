from typing import List, Optional

from app.core.db import get_db


class DiveTaskRepository:

    @staticmethod
    def create_task(
        system_id: int,
        cage_id: int,
        assigned_to: int,
        assigned_by: int,
        title: str | None,
        description: str | None,
        due_date,
    ):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO dive_tasks (
                system_id,
                cage_id,
                assigned_to,
                assigned_by,
                title,
                description,
                status,
                due_date
            )
            VALUES (%s, %s, %s, %s, %s, %s, 'pending', %s)
            RETURNING id, system_id, cage_id, assigned_to, assigned_by, title, description, status, due_date, created_at
        """, (system_id, cage_id, assigned_to, assigned_by, title, description, due_date))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_tasks_by_user(user_id: int) -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, system_id, cage_id, assigned_to, assigned_by, title, description, status, due_date, created_at
            FROM dive_tasks
            WHERE assigned_to = %s
            ORDER BY created_at DESC
        """, (user_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def get_tasks_by_system(system_id: int) -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, system_id, cage_id, assigned_to, assigned_by, title, description, status, due_date, created_at
            FROM dive_tasks
            WHERE system_id = %s
            ORDER BY created_at DESC
        """, (system_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def get_user_by_id(user_id: int) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM users
            WHERE id = %s
        """, (user_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_cage_by_id(cage_id: int) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM cages
            WHERE id = %s
        """, (cage_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_system_city_and_company(system_id: int) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                s.id,
                s.city_id,
                c.region_id,
                r.company_id
            FROM systems s
            LEFT JOIN cities c ON s.city_id = c.id
            LEFT JOIN regions r ON c.region_id = r.id
            WHERE s.id = %s
        """, (system_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row