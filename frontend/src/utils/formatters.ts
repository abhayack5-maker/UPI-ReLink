import { BankAccount, DeviceSession, SecurityAlert, SecurityLevel } from '../types';

export function formatInr(amount: number, showDecimals = true): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 10) {
    const last2 = digits.slice(-2);
    const first2 = digits.slice(-10, -8);
    return `+91 ${first2}XXX XXX${last2}`;
  }
  return '+91 98XXX XXX10';
}

export function maskAccountNumber(accountNumber: string): string {
  const clean = accountNumber.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return `•••• •••• ${clean.slice(-4)}`;
}

export function computeSecuritySummary(
  accounts: BankAccount[],
  devices: DeviceSession[],
  alerts: SecurityAlert[]
): {
  level: SecurityLevel;
  score: number;
  otherActiveDevicesCount: number;
  unrecognizedAccountsCount: number;
  unresolvedAlertsCount: number;
} {
  const unrecognizedAccountsCount = accounts.filter(
    (a) => !a.isRecognized && !a.isReported
  ).length;
  const otherActiveDevicesCount = devices.filter(
    (d) => !d.isCurrentDevice && d.status === 'Active'
  ).length;
  const inactiveOtherDevicesCount = devices.filter(
    (d) => !d.isCurrentDevice && d.status === 'Inactive'
  ).length;
  const unresolvedAlerts = alerts.filter((al) => !al.resolved);
  const unresolvedRiskAlerts = unresolvedAlerts.filter((al) => al.severity === 'risk').length;

  let score = 100;
  score -= unrecognizedAccountsCount * 35;
  score -= otherActiveDevicesCount * 22;
  score -= inactiveOtherDevicesCount * 8;
  score -= unresolvedRiskAlerts * 15;
  score -= Math.max(0, accounts.length - 1) * 5;
  score = Math.max(12, Math.min(100, score));

  let level: SecurityLevel = 'safe';
  if (unrecognizedAccountsCount > 0 || unresolvedRiskAlerts > 0) {
    level = 'risk';
  } else if (
    otherActiveDevicesCount > 0 ||
    unresolvedAlerts.length > 0 ||
    accounts.length > 1
  ) {
    level = 'review';
  }

  return {
    level,
    score,
    otherActiveDevicesCount,
    unrecognizedAccountsCount,
    unresolvedAlertsCount: unresolvedAlerts.length,
  };
}

export function generateUtr(): string {
  const now = Date.now().toString().slice(-8);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `4334${now}${rand}`.slice(0, 12);
}
