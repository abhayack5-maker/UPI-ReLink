from database import get_db_connection


def record_audit_event(event_type, description):
    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO audit_logs (event_type, description)
        VALUES (?, ?)
        """,
        (event_type, description)
    )

    connection.commit()
    connection.close()
