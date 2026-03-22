import psycopg2
from psycopg2 import Error
from psycopg2.extras import RealDictCursor
from fastapi import HTTPException


def get_db():
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="aquamind_v2",
            user="postgres",
            password="1234",
            client_encoding="UTF8"
        )
        conn.set_client_encoding("UTF8")
        return conn
    except Error as e:
        raise HTTPException(
            status_code=500,
            detail=f"Veritabanı bağlantı hatası: {str(e)}"
        )


def get_dict_cursor(conn):
    return conn.cursor(cursor_factory=RealDictCursor)


def rows_to_dict_list(columns, rows):
    result = []
    for row in rows:
        item = {}
        for i, col in enumerate(columns):
            value = row[i]
            if hasattr(value, "isoformat"):
                value = str(value)
            item[col] = value
        result.append(item)
    return result