import sqlite3
from pathlib import Path

# Main project directory
BASE_DIR = Path(__file__).resolve().parent

# Database storage directory
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(exist_ok=True)

# Database file location
DATABASE_PATH = INSTANCE_DIR / "upirelink.db"


def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():

    connection = get_db_connection()
    cursor = connection.cursor()

    # Store historical and current UPI associations
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS phone_associations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mobile_number TEXT NOT NULL,
            upi_id TEXT NOT NULL,
            association_type TEXT NOT NULL,
            is_current INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Store previous activity indicators
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS activity_status (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mobile_number TEXT NOT NULL,
            activity_status TEXT NOT NULL,
            checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
        # Store individual UPI transaction activity records
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS upi_activity_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            upi_id TEXT NOT NULL,
            transaction_date DATE NOT NULL,
            source_type TEXT NOT NULL
        )
    """)

    # Store bank account status indicators
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS bank_status (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mobile_number TEXT NOT NULL,
            account_status TEXT NOT NULL,
            checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Store simulated payment transactions
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mobile_number TEXT NOT NULL,
            upi_id TEXT NOT NULL,
            amount REAL NOT NULL,
            risk_decision TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)


    # Add payment_status column if it does not exist
    cursor.execute("PRAGMA table_info(transactions)")
    columns = [column["name"] for column in cursor.fetchall()]

    if "payment_status" not in columns:
        cursor.execute("""
            ALTER TABLE transactions
            ADD COLUMN payment_status TEXT DEFAULT 'UNKNOWN'
        """)

    # Refresh table columns after migration
    cursor.execute("PRAGMA table_info(transactions)")
    columns = [column["name"] for column in cursor.fetchall()]

    # Add verification_status column if it does not exist
    if "verification_status" not in columns:
        cursor.execute("""
            ALTER TABLE transactions
            ADD COLUMN verification_status TEXT DEFAULT 'NOT_REQUIRED'
        """)

    # Store security audit logs
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event_type TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)


    connection.commit()
    connection.close()