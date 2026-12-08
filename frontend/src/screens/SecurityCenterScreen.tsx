import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  BankAccount,
  DeviceSession,
  Language,
  SecurityAlert,
  UserProfile,
} from '../types';
import { getStrings } from '../i18n/strings';
import {
  computeSecuritySummary,
  maskAccountNumber,
  maskPhoneNumber,
} from '../utils/formatters';
import { SecurityBadge } from '../components/SecurityBadge';
import { AccountCard } from '../components/AccountCard';
import { DeviceCard } from '../components/DeviceCard';
import { AlertItem } from '../components/AlertItem';
import { BottomSheet } from '../components/BottomSheet';
import { EmptyState, ErrorState, SkeletonList } from '../components/StateViews';

interface SecurityCenterScreenProps {
  lang: Language;
  user: UserProfile;
  accounts: BankAccount[];
  devices: DeviceSession[];
  alerts: SecurityAlert[];
  phoneRevealed: boolean;
  revealedAccountIds: string[];
  onRequestPhoneReveal: () => void;
  onHidePhone: () => void;
  onRequestAccountReveal: (accountId: string) => void;
  onHideAccountReveal: (accountId: string) => void;
  onRemoveAccount: (accountId: string) => void;
  onReportAccount: (accountId: string) => void;
  onLogoutDevice: (deviceId: string) => void;
  onReportDevice: (deviceId: string) => void;
  onAcknowledgeAlert: (alertId: string) => void;
  isLoading: boolean;
  hasError: boolean;
  onRetryLoad: () => void;
}

type SecurityTab = 'overview' | 'accounts' | 'devices';

export const SecurityCenterScreen: React.FC<SecurityCenterScreenProps> = ({
  lang,
  user,
  accounts,
  devices,
  alerts,
  phoneRevealed,
  revealedAccountIds,
  onRequestPhoneReveal,
  onHidePhone,
  onRequestAccountReveal,
  onHideAccountReveal,
  onRemoveAccount,
  onReportAccount,
  onLogoutDevice,
  onReportDevice,
  onAcknowledgeAlert,
  isLoading,
  hasError,
  onRetryLoad,
}) => {
  const t = getStrings(lang);
  const [activeTab, setActiveTab] = useState<SecurityTab>('overview');
  const [eduOpen, setEduOpen] = useState(false);

  // Progressive disclosure sheets & destructive confirmations
  const [detailAccount, setDetailAccount] = useState<BankAccount | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'remove_account' | 'report_account' | 'logout_device' | 'report_device';
    account?: BankAccount;
    device?: DeviceSession;
  } | null>(null);

  const security = computeSecuritySummary(accounts, devices, alerts);
  const activeAccounts = accounts.filter((a) => !a.isReported);
  const hasUnrecognized = accounts.some((a) => !a.isRecognized && !a.isReported);

  const handleSecureFromAlert = (alert: SecurityAlert) => {
    if (alert.relatedAccountId) {
      const targetAcc = accounts.find((a) => a.id === alert.relatedAccountId);
      setActiveTab('accounts');
      if (targetAcc && !targetAcc.isReported) {
        setConfirmAction({ type: 'report_account', account: targetAcc });
      }
    } else if (alert.relatedDeviceId) {
      const targetDev = devices.find((d) => d.id === alert.relatedDeviceId);
      setActiveTab('devices');
      if (targetDev && targetDev.status === 'Active') {
        setConfirmAction({ type: 'logout_device', device: targetDev });
      }
    }
  };

  const executeConfirmedAction = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'remove_account' && confirmAction.account) {
      onRemoveAccount(confirmAction.account.id);
    } else if (confirmAction.type === 'report_account' && confirmAction.account) {
      onReportAccount(confirmAction.account.id);
    } else if (confirmAction.type === 'logout_device' && confirmAction.device) {
      onLogoutDevice(confirmAction.device.id);
    } else if (confirmAction.type === 'report_device' && confirmAction.device) {
      onReportDevice(confirmAction.device.id);
    }
    setConfirmAction(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonList count={4} />
      </div>
    );
  }

  if (hasError) {
    return (
      <ErrorState
        title={t.history.errorTitle}
        description={t.history.errorDesc}
        retryLabel={t.history.retry}
        onRetry={onRetryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Live Security Score Card */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100 leading-snug">
              {t.security.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {t.security.subtitle}
            </p>
          </div>
          <SecurityBadge level={security.level} lang={lang} />
        </div>

        {/* Linked Phone Number & Score Row */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {accounts.length} {t.security.linkedSummaryPrefix}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {phoneRevealed ? user.phone : maskPhoneNumber(user.phone)}
              </span>
              <button
                type="button"
                onClick={phoneRevealed ? onHidePhone : onRequestPhoneReveal}
                className="min-h-[36px] px-2 text-xs font-medium text-[#0F4C81] dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
              >
                {phoneRevealed ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>{t.security.hideNumber}</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.security.tapToReveal}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.security.scoreLabel}
            </p>
            <p className="text-xl font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
              {security.score}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </p>
          </div>
        </div>

        {/* Severity Banner for Other Active Devices */}
        <div
          className={`mt-4 p-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium ${
            security.otherActiveDevicesCount > 0
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>
            {security.otherActiveDevicesCount > 0
              ? `${t.security.otherDeviceBanner} ${security.otherActiveDevicesCount} ${
                  security.otherActiveDevicesCount === 1
                    ? t.security.otherDeviceSuffix
                    : t.security.otherDevicesSuffix
                }`
              : t.security.allDevicesSafeBanner}
          </span>
        </div>

        {/* Unrecognized Bank Account Warning */}
        {hasUnrecognized && (
          <div className="mt-2.5 p-3 rounded-xl border bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200 flex items-start gap-2.5 text-xs font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <span>{t.security.unrecognizedAlertBanner}</span>
          </div>
        )}

        {/* Calm Multi-account Informational Warning */}
        {!hasUnrecognized && activeAccounts.length > 1 && (
          <div className="mt-2.5 p-3 rounded-xl border bg-amber-50/70 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 flex items-start gap-2.5 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">{t.security.multiAccountWarningTitle}</p>
              <p className="mt-0.5 leading-relaxed opacity-90">
                {t.security.multiAccountWarningBody}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Educational Microcopy (Collapsible Progressive Disclosure) */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => setEduOpen((v) => !v)}
          aria-expanded={eduOpen}
          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            <HelpCircle className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 shrink-0" />
            <span>{t.security.eduTitle}</span>
          </span>
          {eduOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {eduOpen && (
          <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {t.security.eduAccountQ}
              </p>
              <p className="mt-1">{t.security.eduAccountA}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {t.security.eduDeviceQ}
              </p>
              <p className="mt-1">{t.security.eduDeviceA}</p>
            </div>
          </div>
        )}
      </section>

      {/* Segmented Navigation Tabs */}
      <div
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
          className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-medium transition-colors truncate ${
            activeTab === 'overview'
              ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          {t.security.tabs.overview} ({security.unresolvedAlertsCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'accounts'}
          onClick={() => setActiveTab('accounts')}
          className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-medium transition-colors truncate ${
            activeTab === 'accounts'
              ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          {t.security.tabs.accounts} ({accounts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'devices'}
          onClick={() => setActiveTab('devices')}
          className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-medium transition-colors truncate ${
            activeTab === 'devices'
              ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          {t.security.tabs.devices} ({devices.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <EmptyState
              title={lang === 'hi' ? 'कोई सुरक्षा अलर्ट नहीं' : 'No security alerts'}
              description={
                lang === 'hi'
                  ? 'आपके नंबर की सभी हालिया गतिविधियाँ सुरक्षित हैं।'
                  : 'All recent activity on your mobile number looks safe.'
              }
            />
          ) : (
            alerts.map((alert) => (
              <AlertItem
                key={alert.id}
                alert={alert}
                lang={lang}
                onAcknowledge={(a) => onAcknowledgeAlert(a.id)}
                onSecureAction={handleSecureFromAlert}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'accounts' && (
        <div className="space-y-3">
          {accounts.length === 0 ? (
            <EmptyState
              title={lang === 'hi' ? 'कोई बैंक खाता नहीं मिला' : 'No linked bank accounts'}
              description={
                lang === 'hi'
                  ? 'आपका मोबाइल नंबर अभी किसी बैंक खाते से लिंक नहीं है।'
                  : 'Your mobile number currently has no linked bank accounts.'
              }
            />
          ) : (
            accounts.map((acc) => (
              <AccountCard
                key={acc.id}
                account={acc}
                lang={lang}
                mode="security"
                isRevealed={revealedAccountIds.includes(acc.id)}
                onRequestReveal={onRequestAccountReveal}
                onHideReveal={onHideAccountReveal}
                onViewDetails={setDetailAccount}
                onRemove={(account) =>
                  setConfirmAction({ type: 'remove_account', account })
                }
                onReport={(account) =>
                  setConfirmAction({ type: 'report_account', account })
                }
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'devices' && (
        <div className="space-y-3">
          {devices.map((dev) => (
            <DeviceCard
              key={dev.id}
              device={dev}
              lang={lang}
              onLogoutDevice={(device) =>
                setConfirmAction({ type: 'logout_device', device })
              }
              onReportDevice={(device) =>
                setConfirmAction({ type: 'report_device', device })
              }
            />
          ))}
        </div>
      )}

      {/* Account Details Bottom Sheet */}
      <BottomSheet
        open={Boolean(detailAccount)}
        onClose={() => setDetailAccount(null)}
        title={detailAccount?.bankName}
        subtitle={detailAccount?.branch}
      >
        {detailAccount && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? 'खाता संख्या' : 'Account number'}
              </span>
              <span className="font-mono font-medium tabular-nums">
                {revealedAccountIds.includes(detailAccount.id)
                  ? detailAccount.accountNumberFull
                  : maskAccountNumber(detailAccount.accountNumberFull)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">IFSC</span>
              <span className="font-mono font-medium">{detailAccount.ifsc}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? 'लिंक तिथि' : 'Date linked'}
              </span>
              <span className="tabular-nums">{detailAccount.linkedDate}</span>
            </div>
            <div className="py-2">
              <span className="text-slate-500 dark:text-slate-400 block mb-1">
                {lang === 'hi' ? 'जुड़ी हुई UPI ID' : 'Linked UPI ID(s)'}
              </span>
              <div className="space-y-1 font-mono text-xs text-slate-800 dark:text-slate-200">
                {detailAccount.upiIds.map((id) => (
                  <p key={id}>{id}</p>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDetailAccount(null)}
              className="w-full min-h-[48px] mt-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium text-sm"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Destructive / Security Action Confirmation Bottom Sheet */}
      <BottomSheet
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction?.type === 'remove_account'
            ? lang === 'hi'
              ? 'क्या इस बैंक खाते को हटाएँ?'
              : 'Remove linked bank account?'
            : confirmAction?.type === 'report_account'
              ? lang === 'hi'
                ? 'अनजान खाता रिपोर्ट करें?'
                : 'Report unrecognized account?'
              : confirmAction?.type === 'logout_device'
                ? lang === 'hi'
                  ? 'अन्य डिवाइस से लॉग आउट करें?'
                  : 'Log out of this device?'
                : lang === 'hi'
                  ? 'संदिग्ध डिवाइस की रिपोर्ट करें?'
                  : 'Report suspicious device?'
        }
      >
        {confirmAction && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              {confirmAction.type === 'remove_account' && (
                <p>
                  {lang === 'hi'
                    ? `${confirmAction.account?.bankName} (${maskAccountNumber(confirmAction.account?.accountNumberFull || '')}) को हटाने से इस खाते की UPI ID निष्क्रिय हो जाएगी और इस पर चल रहे AutoPay मैंडेट रुक जाएँगे।`
                    : `Removing ${confirmAction.account?.bankName} (${maskAccountNumber(confirmAction.account?.accountNumberFull || '')}) unlinks its UPI IDs from this app and pauses any active UPI AutoPay mandates on it.`}
                </p>
              )}
              {confirmAction.type === 'report_account' && (
                <p>
                  {lang === 'hi'
                    ? `रिपोर्ट करने पर ${confirmAction.account?.bankName} के साथ इस नंबर की UPI लिंकेज तुरंत फ्रीज़ हो जाएगी और सुरक्षा समीक्षा टिकट दर्ज होगा।`
                    : `Reporting ${confirmAction.account?.bankName} immediately freezes its UPI linkage to your phone number and raises a dispute alert with the bank.`}
                </p>
              )}
              {confirmAction.type === 'logout_device' && (
                <p>
                  {lang === 'hi'
                    ? `${confirmAction.device?.model} (${confirmAction.device?.city}) से लॉग आउट करने पर उस फ़ोन का UPI सत्र तुरंत समाप्त हो जाएगा। दोबारा उपयोग के लिए सिम सत्यापन आवश्यक होगा।`
                    : `Logging out ${confirmAction.device?.model} (${confirmAction.device?.city}) immediately revokes its UPI access. That phone will require fresh SIM verification to sign back in.`}
                </p>
              )}
              {confirmAction.type === 'report_device' && (
                <p>
                  {lang === 'hi'
                    ? `${confirmAction.device?.model} को संदिग्ध चिह्नित करने से वह डिवाइस तुरंत लॉग आउट हो जाएगा और 24 घंटे के लिए नया सिम-बाइंडिंग लॉक लग जाएगा।`
                    : `Reporting ${confirmAction.device?.model} logs the session out immediately and locks new SIM-binding attempts on your number for 24 hours.`}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {t.pin.cancel}
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className={`flex-1 min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-medium text-white inline-flex items-center justify-center gap-1.5 ${
                  confirmAction.type === 'report_account' ||
                  confirmAction.type === 'report_device'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-slate-900 dark:bg-blue-600 hover:opacity-95'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {confirmAction.type === 'remove_account'
                    ? t.security.actions.remove
                    : confirmAction.type === 'report_account'
                      ? lang === 'hi'
                        ? 'रिपोर्ट और फ्रीज़ करें'
                        : 'Report & freeze'
                      : confirmAction.type === 'logout_device'
                        ? lang === 'hi'
                          ? 'लॉग आउट करें'
                          : 'Log out device'
                        : lang === 'hi'
                          ? 'संदिग्ध रिपोर्ट करें'
                          : 'Report device'}
                </span>
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
