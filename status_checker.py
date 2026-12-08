
from database import get_db_connection


def check_previous_activity(mobile_number):

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT activity_status
        FROM activity_status
        WHERE mobile_number = ?
        ORDER BY id DESC
        LIMIT 1
    """, (mobile_number,))

    result = cursor.fetchone()
    connection.close()

    if result:
        return result["activity_status"]

    return "UNKNOWN"


def check_bank_account_status(mobile_number):

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT account_status
        FROM bank_status
        WHERE mobile_number = ?
        ORDER BY id DESC
        LIMIT 1
    """, (mobile_number,))

    result = cursor.fetchone()
    connection.close()

    if result:
        return result["account_status"]

    return "UNKNOWN"
