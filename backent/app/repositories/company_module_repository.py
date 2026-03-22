from app.core.db import get_db


class CompanyModuleRepository:

    @staticmethod
    def get_module_by_key(module_key: str):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, key, name, description, is_active, created_at
            FROM modules
            WHERE key = %s
            LIMIT 1
        """, (module_key,))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row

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
    def assign_module_to_company(company_id: int, module_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO company_modules (
                company_id,
                module_id,
                is_enabled
            )
            VALUES (%s, %s, TRUE)
            ON CONFLICT (company_id, module_id)
            DO UPDATE SET is_enabled = TRUE
            RETURNING id, company_id, module_id, is_enabled, starts_at, ends_at, created_at
        """, (company_id, module_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def set_company_module_status(company_id: int, module_id: int, is_enabled: bool):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            UPDATE company_modules
            SET is_enabled = %s
            WHERE company_id = %s
              AND module_id = %s
            RETURNING id, company_id, module_id, is_enabled, starts_at, ends_at, created_at
        """, (is_enabled, company_id, module_id))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_company_modules(company_id: int):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                cm.id,
                cm.company_id,
                m.id AS module_id,
                m.key,
                m.name,
                cm.is_enabled,
                cm.starts_at,
                cm.ends_at,
                cm.created_at
            FROM company_modules cm
            INNER JOIN modules m ON m.id = cm.module_id
            WHERE cm.company_id = %s
            ORDER BY m.name ASC
        """, (company_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows

    @staticmethod
    def is_company_module_enabled(company_id: int, module_key: str):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT cm.id
            FROM company_modules cm
            INNER JOIN modules m ON m.id = cm.module_id
            WHERE cm.company_id = %s
              AND m.key = %s
              AND cm.is_enabled = TRUE
              AND m.is_active = TRUE
            LIMIT 1
        """, (company_id, module_key))

        row = cur.fetchone()

        cur.close()
        conn.close()

        return row is not None

    @staticmethod
    def get_all_modules():
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, key, name, description, is_active, created_at
            FROM modules
            ORDER BY name ASC
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows