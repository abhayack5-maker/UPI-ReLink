
def assess_beneficiary_risk(historical_associations, current_association):
    """
    Evaluates possible identity conflicts in UPI associations.
    """

    # Case 1: No current UPI association
    if not current_association:
        return {
            "decision": "BLOCK",
            "risk_level": "HIGH",
            "reason": "No current UPI association found"
        }

    # Case 2: Historical associations exist
    if historical_associations:

        previous_upi_ids = [
            item["upi_id"] for item in historical_associations
        ]

        current_upi_id = current_association["upi_id"]

        # Matching historical and current UPI ID
        if current_upi_id in previous_upi_ids:
            return {
                "decision": "VERIFY",
                "risk_level": "MEDIUM",
                "reason": "UPI ID matches historical records, but ownership is not verified"
            }

        # Different historical and current UPI IDs
        return {
            "decision": "WARN",
            "risk_level": "MEDIUM",
            "reason": "Current UPI association differs from historical records"
        }

    # Case 3: No historical association
    return {
        "decision": "ALLOW",
        "risk_level": "LOW",
        "reason": "No historical association conflict detected"
    }
