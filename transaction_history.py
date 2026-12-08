from database import get_db_connection


def get_transaction_history():

    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            id,
            mobile_number,
            upi_id,
            amount,
            risk_decision,
            payment_status,
            verification_status,
            created_at
        FROM transactions
        ORDER BY id DESC
    """)

    transactions = [
        dict(row) for row in cursor.fetchall()
    ]

    connection.close()

    return transactions