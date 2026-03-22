from typing import Optional, List
from app.core.db import get_db


class CageRepository:

    @staticmethod
    def get_cage_by_code(code: str) -> Optional[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM cages WHERE code = %s
        """, (code,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def create_cage(name: str, code: str, system_id: int) -> dict:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO cages (name, code, system_id, is_active)
            VALUES (%s, %s, %s, TRUE)
            RETURNING id, name, code, system_id, is_active, created_at
        """, (name, code, system_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_all_cages() -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM cages
            ORDER BY created_at DESC
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def get_cages_by_system(system_id: int) -> List[dict]:
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT * FROM cages
            WHERE system_id = %s AND is_active = TRUE
            ORDER BY created_at DESC
        """, (system_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def deactivate_cage(cage_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            UPDATE cages
            SET is_active = FALSE
            WHERE id = %s
        """, (cage_id,))

        conn.commit()
        cur.close()
        conn.close()