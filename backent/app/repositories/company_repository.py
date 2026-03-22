from app.core.db import get_db


class CompanyRepository:

    @staticmethod
    def get_all_companies():
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, name, is_active, created_at
            FROM companies
            ORDER BY id ASC
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def get_company_by_id(company_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, name, is_active, created_at
            FROM companies
            WHERE id = %s
            LIMIT 1
        """, (company_id,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_company_by_name(name: str):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, name, is_active, created_at
            FROM companies
            WHERE LOWER(name) = LOWER(%s)
            LIMIT 1
        """, (name,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

    @staticmethod
    def create_company(name: str):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO companies (
                name,
                is_active
            )
            VALUES (%s, TRUE)
            RETURNING id, name, is_active, created_at
        """, (name,))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def update_company_status(company_id: int, is_active: bool):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            UPDATE companies
            SET is_active = %s
            WHERE id = %s
            RETURNING id, name, is_active, created_at
        """, (is_active, company_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row