
def evaluate_verification(
    beneficiary_name_match,
    upi_provider_verified,
    recipient_confirmed
):
    """
    Evaluates simulated beneficiary verification checks.
    """

    checks = {
        "beneficiary_name_match": beneficiary_name_match,
        "upi_provider_verified": upi_provider_verified,
        "recipient_confirmed": recipient_confirmed
    }

    # All three checks must pass
    if all(value is True for value in checks.values()):
        return {
            "verification_status": "VERIFIED",
            "checks": checks,
            "message": "All beneficiary verification checks passed"
        }

    # At least one check failed
    if any(value is False for value in checks.values()):
        return {
            "verification_status": "NOT_VERIFIED",
            "checks": checks,
            "message": "One or more beneficiary verification checks failed"
        }

    # One or more checks have not been completed
    return {
        "verification_status": "PENDING",
        "checks": checks,
        "message": "Beneficiary verification is incomplete"
    }
