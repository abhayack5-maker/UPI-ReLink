
from database import get_db_connection


def get_audit_logs():

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            id,
            event_type,
            description,
            created_at
        FROM audit_logs
        ORDER BY id DESC
    """)

    logs = [
        dict(row) for row in cursor.fetchall()
    ]

    connection.close()

    return logs
