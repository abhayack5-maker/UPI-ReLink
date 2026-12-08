
from database import get_db_connection


def check_upi_activity(upi_id):

    connection = get_db_connection()
    cursor = connection.cursor()

    # Check whether any activity records exist for this UPI ID
    cursor.execute("""
        SELECT COUNT(*) AS total_records,
               MAX(transaction_date) AS last_transaction_date
        FROM upi_activity_records
        WHERE upi_id = ?
    """, (upi_id,))

    overall_result = cursor.fetchone()

    total_records = overall_result["total_records"]
    last_transaction_date = overall_result["last_transaction_date"]

    # No records means activity cannot be determined
    if total_records == 0:
        connection.close()

        return {
            "upi_id": upi_id,
            "activity_status": "UNKNOWN",
            "transactions_last_12_months": 0,
            "last_transaction_date": None,
            "message": "No activity records are available"
        }

    # Count transactions during the last 12 months
    cursor.execute("""
        SELECT COUNT(*) AS activity_count
        FROM upi_activity_records
        WHERE upi_id = ?
        AND date(transaction_date) >= date('now', '-12 months')
        AND date(transaction_date) <= date('now')
    """, (upi_id,))

    activity_result = cursor.fetchone()

    activity_count = activity_result["activity_count"]

    connection.close()

    # Determine activity status
    if activity_count > 0:
        status = "ACTIVE"
        message = "Transaction activity found in the last 12 months"
    else:
        status = "NO_RECENT_ACTIVITY"
        message = "No transactions found in the last 12 months"

    return {
        "upi_id": upi_id,
        "activity_status": status,
        "transactions_last_12_months": activity_count,
        "last_transaction_date": last_transaction_date,
        "message": message
    }
