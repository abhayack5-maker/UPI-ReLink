
import pytest
from verification_checker import evaluate_verification


@pytest.mark.parametrize(
    "name_match, provider_verified, recipient_confirmed, expected",
    [
        (True, True, True, "VERIFIED"),
        (False, True, True, "NOT_VERIFIED"),
        (True, False, True, "NOT_VERIFIED"),
        (True, True, False, "NOT_VERIFIED"),
        (True, None, True, "PENDING"),
        (None, True, True, "PENDING"),
        (True, True, None, "PENDING"),
        (False, None, True, "NOT_VERIFIED"),
    ]
)
def test_evaluate_verification(
    name_match,
    provider_verified,
    recipient_confirmed,
    expected
):
    result = evaluate_verification(
        name_match,
        provider_verified,
        recipient_confirmed
    )

    assert result["verification_status"] == expected

    assert result["checks"] == {
        "beneficiary_name_match": name_match,
        "upi_provider_verified": provider_verified,
        "recipient_confirmed": recipient_confirmed
    }
