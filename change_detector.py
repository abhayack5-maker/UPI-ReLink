
def detect_upi_change(historical_associations, current_association):
    """
    Detects whether the current UPI ID differs from previous associations.
    """

    # No current UPI association
    if not current_association:
        return {
            "change_detected": False,
            "change_type": "NO_CURRENT_ASSOCIATION",
            "message": "No current UPI association found"
        }

    # No previous association
    if not historical_associations:
        return {
            "change_detected": False,
            "change_type": "NEW_ASSOCIATION",
            "message": "No historical UPI association found"
        }

    previous_upi_ids = [
        item["upi_id"] for item in historical_associations
    ]

    current_upi_id = current_association["upi_id"]

    # Check whether the current UPI ID is different
    if current_upi_id not in previous_upi_ids:
        return {
            "change_detected": True,
            "change_type": "UPI_ID_CHANGED",
            "message": "Current UPI ID differs from historical association"
        }

    return {
        "change_detected": False,
        "change_type": "NO_CHANGE",
        "message": "Current UPI ID matches a historical association"
    }
