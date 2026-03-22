from app.core.db import get_db


class UserManagementRepository:

    @staticmethod
    def create_user(company_id, city_id, system_id, full_name, email, password, role, created_by):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO users (
                company_id,
                city_id,
                system_id,
                full_name,
                email,
                password,
                role,
                is_active,
                created_by
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, TRUE, %s)
            RETURNING id, company_id, city_id, system_id, full_name, email, role, is_active, created_at
        """, (company_id, city_id, system_id, full_name, email, password, role, created_by))

        row = cur.fetchone()

        conn.commit()
        cur.close()
        conn.close()

        return row

    @staticmethod
    def get_users_by_system(system_id):
        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            SELECT id, full_name, email, role, is_active
            FROM users
            WHERE system_id = %s
        """, (system_id,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return rows