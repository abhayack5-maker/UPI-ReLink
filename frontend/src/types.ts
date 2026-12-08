export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type SecurityLevel = 'safe' | 'review' | 'risk';

export type ScreenId =
  | 'home'
  | 'security'
  | 'scan'
  | 'send'
  | 'collect'
  | 'history'
  | 'banks'
  | 'profile'
  | 'onboarding';

export type SendMode = 'contact' | 'upi' | 'bank';

export interface UserProfile {
  name: string;
  phone: string; // e.g. '+91 98204 51710'
  upiId: string;
  city: string;
  memberSince: string;
}

export interface BankAccount {
  id: string;
  bankCode: 'HDFC' | 'SBI' | 'ICICI' | 'AXIS' | 'KOTAK' | 'YES';
  bankName: string;
  accountNumberFull: string;
  ifsc: string;
  branch: string;
  upiIds: string[];
  linkedDate: string;
  isPrimary: boolean;
  isRecognized: boolean;
  isReported?: boolean;
  balance: number;
}

export type DeviceStatus = 'Active' | 'Inactive' | 'Removed';

export interface DeviceSession {
  id: string;
  model: string;
  os: string;
  city: string;
  firstRegistered: string;
  lastActive: string;
  status: DeviceStatus;
  isCurrentDevice: boolean;
  isSuspicious?: boolean;
}

export type AlertType =
  | 'new_bank'
  | 'new_device'
  | 'sim_change'
  | 'pin_reset';

export type AlertSeverity = 'risk' | 'review' | 'safe';

export interface SecurityAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  timestamp: string;
  resolved: boolean;
  resolutionNote?: string;
  relatedAccountId?: string;
  relatedDeviceId?: string;
}

export type TransactionDirection = 'sent' | 'received';
export type TransactionStatus = 'success' | 'failed' | 'pending';

export interface Transaction {
  id: string;
  utr: string;
  counterpartyName: string;
  counterpartyUpi: string;
  direction: TransactionDirection;
  status: TransactionStatus;
  amount: number;
  timestamp: string;
  isoDate: string;
  bankAccountId: string;
  bankName: string;
  note?: string;
  category: string;
}

export interface CollectRequest {
  id: string;
  requesterName: string;
  requesterUpi: string;
  amount: number;
  note: string;
  expiresIn: string;
  direction: 'incoming' | 'outgoing';
  status: 'pending' | 'approved' | 'declined';
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  verifiedName: string;
  recent?: boolean;
}

export interface DiscoverableBank {
  bankCode: 'HDFC' | 'SBI' | 'ICICI' | 'AXIS' | 'KOTAK' | 'YES';
  bankName: string;
  discoveredAccountFull: string;
  ifsc: string;
  branch: string;
  suggestedUpi: string;
  balance: number;
}

export interface MerchantQrPreset {
  id: string;
  name: string;
  upiId: string;
  city: string;
  category: string;
  suggestedAmount?: number;
}

export interface NotificationSettings {
  transactions: boolean;
  securityAlerts: boolean;
  collectRequests: boolean;
}
