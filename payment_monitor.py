
def evaluate_payment(
    risk_result,
    warning_confirmed=False,
    verification_status=None
):
    """
    Determines whether a simulated payment can proceed.
    """

    decision = risk_result["decision"]

    # Case 1: High-risk beneficiary
    if decision == "BLOCK":
        return {
            "payment_status": "REJECTED",
            "message": "Payment blocked due to high beneficiary risk"
        }

    # Case 2: Ownership verification required
    if decision == "VERIFY":

        if verification_status == "NOT_VERIFIED":
            return {
                "payment_status": "REJECTED",
                "message": "Beneficiary verification failed"
            }

        if verification_status != "VERIFIED":
            return {
                "payment_status": "VERIFICATION_REQUIRED",
                "message": "Complete beneficiary verification before proceeding"
            }

        return {
            "payment_status": "APPROVED",
            "message": "Beneficiary verification passed. Payment approved for simulation"
        }

    # Case 3: Beneficiary details changed
    if decision == "WARN" and not warning_confirmed:
        return {
            "payment_status": "CONFIRMATION_REQUIRED",
            "message": "Beneficiary details have changed. Confirm before proceeding"
        }

    # Case 4: Low-risk beneficiary or confirmed warning
    if decision in ("ALLOW", "WARN"):
        return {
            "payment_status": "APPROVED",
            "message": "Payment approved for simulation"
        }

    # Case 5: Unknown risk decision
    return {
        "payment_status": "REJECTED",
        "message": "Unknown risk decision"
    }
