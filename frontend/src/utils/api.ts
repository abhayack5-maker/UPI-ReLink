
const API_BASE_URL = 'http://127.0.0.1:5000';

export type RiskDecision = 'ALLOW' | 'WARN' | 'BLOCK' | 'VERIFY';

export type VerificationStatus =
  | 'VERIFIED'
  | 'NOT_VERIFIED'
  | 'PENDING';

export type PaymentStatus =
  | 'APPROVED'
  | 'REJECTED'
  | 'CONFIRMATION_REQUIRED'
  | 'VERIFICATION_REQUIRED';

export interface BeneficiaryRiskResponse {
  success: boolean;
  mobile_number: string;
  historical_association_count: number;

  risk_result: {
    decision: RiskDecision;
    risk_level: string;
    reason: string;
  };

  change_result: {
    change_detected: boolean;
    change_type: string;
    message: string;
  };

  current_association: {
    upi_id: string;
  } | null;
}

export interface PaymentApiResponse {
  success: boolean;
  mobile_number: string;
  amount: number;

  risk_result: {
    decision: RiskDecision;
    risk_level: string;
    reason: string;
  };

  verification_result: {
    verification_status: VerificationStatus;
  } | null;

  payment_result: {
    payment_status: PaymentStatus;
    [key: string]: unknown;
  };
}

export interface PaymentRequest {
  mobileNumber: string;
  amount: number;
  warningConfirmed?: boolean;
  beneficiaryNameMatch?: boolean | null;
  upiProviderVerified?: boolean | null;
  recipientConfirmed?: boolean | null;
}

// Check beneficiary risk
export async function checkBeneficiaryRisk(
  mobileNumber: string
): Promise<BeneficiaryRiskResponse> {
  const cleanMobile = mobileNumber.replace(/\D/g, '').slice(-10);

  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    throw new Error('A valid 10-digit mobile number is required.');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/beneficiary/${cleanMobile}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Unable to check beneficiary risk.'
    );
  }

  return data as BeneficiaryRiskResponse;
}

// Submit payment request
export async function submitPayment(
  payment: PaymentRequest
): Promise<PaymentApiResponse> {
  const cleanMobile = payment.mobileNumber
    .replace(/\D/g, '')
    .slice(-10);

  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    throw new Error('A valid 10-digit mobile number is required.');
  }

  if (!Number.isFinite(payment.amount) || payment.amount <= 0) {
    throw new Error('Enter a valid payment amount.');
  }

  const response = await fetch(`${API_BASE_URL}/api/payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      mobile_number: cleanMobile,
      amount: payment.amount,
      warning_confirmed: payment.warningConfirmed ?? false,
      beneficiary_name_match:
        payment.beneficiaryNameMatch ?? null,
      upi_provider_verified:
        payment.upiProviderVerified ?? null,
      recipient_confirmed:
        payment.recipientConfirmed ?? null,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || 'Unable to process payment request.'
    );
  }

  return data as PaymentApiResponse;
}
