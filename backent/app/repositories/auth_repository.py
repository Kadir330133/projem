from psycopg2 import Error
from fastapi import HTTPException

from app.core.db import get_db


def get_user_by_email(email: str):
    conn = None
    cur = None
    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute(
            """
            SELECT id, company_id, city_id, system_id, full_name, email, password, role, is_active, created_at
            FROM users
            WHERE LOWER(email) = %s
            LIMIT 1
            """,
            (email.strip().lower(),)
        )

        user = cur.fetchone()
        return user

    except Error as e:
        raise HTTPException(status_code=500, detail=f"Veritabanı hatası: {str(e)}")
    finally:
        if cur:
            cur.close()
        if conn:
            conn.close()


def get_user_by_id(user_id: int):
    conn = None
    cur = None
    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute(
            """
            SELECT id, company_id, city_id, system_id, full_name, email, password, role, is_active, created_at
            FROM users
            WHERE id = %s
            LIMIT 1
            """,
            (user_id,)
        )

        user = cur.fetchone()
        return user

    except Error as e:
        raise HTTPException(status_code=500, detail=f"Veritabanı hatası: {str(e)}")
    finally:
        if cur:
            cur.close()
        if conn:
            conn.close()


def update_user_password(user_id: int, hashed_password: str):
    conn = None
    cur = None
    try:
        conn = get_db()
        cur = conn.cursor()

        cur.execute(
            """
            UPDATE users
            SET password = %s
            WHERE id = %s
            """,
            (hashed_password, user_id)
        )

        conn.commit()
        return cur.rowcount > 0

    except Error as e:
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail=f"Veritabanı hatası: {str(e)}")
    finally:
        if cur:
            cur.close()
        if conn:
            conn.close()