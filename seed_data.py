
from database import get_db_connection


def add_test_data():

    connection = get_db_connection()
    cursor = connection.cursor()

    # Remove previous test records to avoid duplicates
    test_numbers = (
        "7668754023",
        "9887008139",
        "9008578451",
        "6360412619"
    )

    cursor.executemany(
        "DELETE FROM phone_associations WHERE mobile_number = ?",
        [(number,) for number in test_numbers]
    )

    # Test 1: Different historical and current UPI IDs - WARN
    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("7668754023", "olduser@demo", "HISTORICAL", 0))

    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("7668754023", "newuser@demo", "CURRENT", 1))

    # Test 2: Historical association but no current association - BLOCK
    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("9887008139", "previous@demo", "HISTORICAL", 0))

    # Test 3: Current association only - ALLOW
    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("9008578451", "current@demo", "CURRENT", 1))

    # Test 4: Matching historical and current UPI IDs - ALLOW
    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("6360412619", "sameuser@demo", "HISTORICAL", 0))

    cursor.execute("""
        INSERT INTO phone_associations
        (mobile_number, upi_id, association_type, is_current)
        VALUES (?, ?, ?, ?)
    """, ("6360412619", "sameuser@demo", "CURRENT", 1))

    # Add previous UPI activity records
    activity_records = [
        ("7668754023", "ACTIVE"),
        ("9887008139", "INACTIVE"),
        ("9008578451", "ACTIVE"),
        ("6360412619", "ACTIVE")
    ]

    cursor.executemany("""
        DELETE FROM activity_status
        WHERE mobile_number = ?
    """, [(number,) for number, status in activity_records])

    cursor.executemany("""
        INSERT INTO activity_status
        (mobile_number, activity_status)
        VALUES (?, ?)
    """, activity_records)

    # Add simulated bank account status records
    bank_records = [
        ("7668754023", "ACTIVE"),
        ("9887008139", "CLOSED"),
        ("9008578451", "ACTIVE"),
        ("6360412619", "ACTIVE")
    ]

    cursor.executemany("""
        DELETE FROM bank_status
        WHERE mobile_number = ?
    """, [(number,) for number, status in bank_records])

    cursor.executemany("""
        INSERT INTO bank_status
        (mobile_number, account_status)
        VALUES (?, ?)
    """, bank_records)


    connection.commit()
    connection.close()

    print("UPI-ReLink test data added successfully!")


def add_upi_activity_data():

    connection = get_db_connection()
    cursor = connection.cursor()

    # Remove previous synthetic activity records
    test_upi_ids = [
        "olduser@demo",
        "previous@demo",
        "current@demo",
        "sameuser@demo"
    ]

    cursor.executemany("""
        DELETE FROM upi_activity_records
        WHERE upi_id = ?
    """, [(upi_id,) for upi_id in test_upi_ids])

    # Add synthetic transaction dates
    activity_records = [
        ("olduser@demo", "2026-08-15", "SYNTHETIC"),
        ("olduser@demo", "2026-05-10", "SYNTHETIC"),
        ("olduser@demo", "2026-02-20", "SYNTHETIC"),

        ("previous@demo", "2024-05-10", "SYNTHETIC"),

        ("current@demo", "2026-10-12", "SYNTHETIC"),

        ("sameuser@demo", "2026-07-20", "SYNTHETIC")
    ]

    cursor.executemany("""
        INSERT INTO upi_activity_records
        (upi_id, transaction_date, source_type)
        VALUES (?, ?, ?)
    """, activity_records)

    connection.commit()
    connection.close()

    print("UPI activity test records added successfully!")

if __name__ == "__main__":
    add_test_data()
    add_upi_activity_data()
       
