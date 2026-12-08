
from flask import Flask, jsonify, request
from flask_cors import CORS
from change_detector import detect_upi_change
from database import initialize_database, get_db_connection
from risk_engine import assess_beneficiary_risk
from audit import record_audit_event
from payment_monitor import evaluate_payment
from transaction_history import get_transaction_history
from audit_monitor import get_audit_logs
from activity_checker import check_upi_activity
from verification_checker import evaluate_verification
from status_checker import (
    check_previous_activity,
    check_bank_account_status
)


app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])
def is_valid_mobile_number(mobile_number):
    return (
        len(mobile_number) == 10
        and mobile_number.isascii()
        and mobile_number.isdigit()
        and mobile_number[0] in "6789"
    )

# Initialize database
initialize_database()


@app.route("/")
def home():
    return jsonify({
        "application": "UPI-ReLink",
        "status": "Running",
        "version": "1.0"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "success": True,
        "message": "UPI-ReLink backend is working",
        "database": "Connected"
    })


@app.route("/api/beneficiary/<mobile_number>")
def check_beneficiary(mobile_number):

    # Validate mobile number format
    if not is_valid_mobile_number(mobile_number):
        return jsonify({
            "success": False,
            "message": "Enter a valid 10-digit mobile number"
        }), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    # Find historical associations
    cursor.execute("""
        SELECT upi_id
        FROM phone_associations
        WHERE mobile_number = ? AND is_current = 0
    """, (mobile_number,))

    historical_associations = [
        dict(row) for row in cursor.fetchall()
    ]

    # Find current association
    cursor.execute("""
        SELECT upi_id
        FROM phone_associations
        WHERE mobile_number = ? AND is_current = 1
        ORDER BY id DESC
        LIMIT 1
    """, (mobile_number,))

    current_row = cursor.fetchone()
    connection.close()

    current_association = (
        dict(current_row) if current_row else None
    )

    # Evaluate beneficiary risk
    risk_result = assess_beneficiary_risk(
        historical_associations,
        current_association
    )
    change_result = detect_upi_change(
    historical_associations,
    current_association
)

    # Record security event
    record_audit_event(
        "BENEFICIARY_CHECK",
        f"Beneficiary check completed with decision: {risk_result['decision']}"
    )

    return jsonify({
        "success": True,
        "mobile_number": mobile_number,
        "current_association": current_association,
        "historical_association_count": len(historical_associations),
        "risk_result": risk_result,
        "change_result": change_result
    })

@app.route("/api/activity/<mobile_number>")
def check_activity(mobile_number):

    if not is_valid_mobile_number(mobile_number):
        return jsonify({
            "success": False,
            "message": "Enter a valid 10-digit mobile number"
        }), 400

    activity = check_previous_activity(mobile_number)

    record_audit_event(
        "ACTIVITY_CHECK",
        f"Previous activity checked for mobile number ending in {mobile_number[-4:]}"
    )

    return jsonify({
        "success": True,
        "mobile_number": mobile_number,
        "previous_activity": activity
    })


@app.route("/api/bank-status/<mobile_number>")
def check_bank_status(mobile_number):

    if not is_valid_mobile_number(mobile_number):
        return jsonify({
            "success": False,
            "message": "Enter a valid 10-digit mobile number"
        }), 400

    status = check_bank_account_status(mobile_number)

    record_audit_event(
        "BANK_STATUS_CHECK",
        f"Bank status checked for mobile number ending in {mobile_number[-4:]}"
    )

    return jsonify({
        "success": True,
        "mobile_number": mobile_number,
        "bank_account_status": status
    })


@app.route("/api/payment", methods=["POST"])

def process_payment():

    data = request.get_json(silent=True) or {}

    mobile_number = str(data.get("mobile_number", "")).strip()
    amount = data.get("amount")
    warning_confirmed = data.get("warning_confirmed", False)

    # Receive simulated verification results
    beneficiary_name_match = data.get("beneficiary_name_match")
    upi_provider_verified = data.get("upi_provider_verified")
    recipient_confirmed = data.get("recipient_confirmed")

    # Validate mobile number
    if not is_valid_mobile_number(mobile_number):
        return jsonify({
            "success": False,
            "message": "Enter a valid 10-digit mobile number"
        }), 400

    # Validate payment amount
    try:
        amount = float(amount)
        if amount <= 0 or not amount < float("inf"):
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "Enter a valid payment amount"
        }), 400

    # Validate confirmation choice
    if not isinstance(warning_confirmed, bool):
        return jsonify({
            "success": False,
            "message": "Invalid confirmation value"
        }), 400

    # Validate verification inputs
    verification_inputs = [
        beneficiary_name_match,
        upi_provider_verified,
        recipient_confirmed
    ]

    for value in verification_inputs:
        if value is not None and not isinstance(value, bool):
            return jsonify({
                "success": False,
                "message": "Invalid verification value"
            }), 400

    # Find beneficiary associations
    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT upi_id
        FROM phone_associations
        WHERE mobile_number = ? AND is_current = 0
    """, (mobile_number,))

    historical_associations = [
        dict(row) for row in cursor.fetchall()
    ]

    cursor.execute("""
        SELECT upi_id
        FROM phone_associations
        WHERE mobile_number = ? AND is_current = 1
        ORDER BY id DESC
        LIMIT 1
    """, (mobile_number,))

    current_row = cursor.fetchone()
    connection.close()

    current_association = dict(current_row) if current_row else None

    # Assess beneficiary risk
    risk_result = assess_beneficiary_risk(
        historical_associations,
        current_association
    )

    # Evaluate verification only when required
    verification_result = None

    if risk_result["decision"] == "VERIFY":
        verification_result = evaluate_verification(
            beneficiary_name_match,
            upi_provider_verified,
            recipient_confirmed
        )

    verification_status = (
        verification_result["verification_status"]
        if verification_result
        else None
    )

    # Evaluate payment
    payment_result = evaluate_payment(
        risk_result,
        warning_confirmed,
        verification_status
    )

    # Record audit event
    record_audit_event(
        "PAYMENT_CHECK",
        f"Payment check completed: {payment_result['payment_status']}"
    )

    # Save all payment attempts
    connection = get_db_connection()
    cursor = connection.cursor()

    upi_id = (
        current_association["upi_id"]
        if current_association
        else "UNKNOWN"
    )

   
    cursor.execute("""
        INSERT INTO transactions
        (
            mobile_number,
            upi_id,
            amount,
            risk_decision,
            payment_status,
            verification_status
        )
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        mobile_number,
        upi_id,
        amount,
        risk_result["decision"],
        payment_result["payment_status"],
        verification_status or "NOT_REQUIRED"
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "success": True,
        "mobile_number": mobile_number,
        "amount": amount,
        "risk_result": risk_result,
        "verification_result": verification_result,
        "payment_result": payment_result
    })

  

@app.route("/api/audit-logs", methods=["GET"])
def audit_logs():

    logs = get_audit_logs()

    return jsonify({
        "success": True,
        "total_logs": len(logs),
        "audit_logs": logs
    })
@app.route("/api/transactions", methods=["GET"])
def transaction_history():

    transactions = get_transaction_history()

    record_audit_event(
        "TRANSACTION_HISTORY_VIEW",
        "Simulated transaction history was viewed"
    )

    return jsonify({
        "success": True,
        "total_transactions": len(transactions),
        "transactions": transactions
    })
@app.route("/api/upi-activity/<upi_id>", methods=["GET"])
def check_upi_activity_api(upi_id):

    result = check_upi_activity(upi_id)

    return jsonify({
        "success": True,
        "data": result
    })

@app.route("/api/verify-beneficiary", methods=["POST"])
def verify_beneficiary():

    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "Verification data is required"
        }), 400

    required_fields = [
        "beneficiary_name_match",
        "upi_provider_verified",
        "recipient_confirmed"
    ]

    for field in required_fields:
        if field not in data or not isinstance(data[field], bool):
            return jsonify({
                "success": False,
                "message": f"Valid boolean value required for {field}"
            }), 400

    result = evaluate_verification(
        data["beneficiary_name_match"],
        data["upi_provider_verified"],
        data["recipient_confirmed"]
    )

    return jsonify({
        "success": True,
        **result
    }), 200




if __name__ == "__main__":
    app.run(debug=True)

