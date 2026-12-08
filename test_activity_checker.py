from activity_checker import check_upi_activity

test_upi_ids = [
    "olduser@demo",
    "previous@demo",
    "current@demo",
    "sameuser@demo",
    "unknown@demo"
]

for upi_id in test_upi_ids:

    result = check_upi_activity(upi_id)

    print("\n----------------------------")
    print("UPI ID:", result["upi_id"])
    print("Status:", result["activity_status"])
    print("Transactions in 12 months:",
          result["transactions_last_12_months"])
    print("Last transaction:",
          result["last_transaction_date"])
    print("Message:", result["message"])
    