import React from 'react';
import {
  ArrowRight,
  AtSign,
  BellRing,
  Building2,
  Eye,
  EyeOff,
  Lock,
  QrCode,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  BankAccount,
  CollectRequest,
  DeviceSession,
  Language,
  ScreenId,
  SecurityAlert,
  SendMode,
  Transaction,
  UserProfile,
} from '../types';
import { getStrings } from '../i18n/strings';
import {
  computeSecuritySummary,
  formatInr,
  maskAccountNumber,
} from '../utils/formatters';
import { BankEmblem } from '../components/BankEmblem';
import { SecurityBadge } from '../components/SecurityBadge';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState, ErrorState, SkeletonList } from '../components/StateViews';

interface HomeScreenProps {
  lang: Language;
  user: UserProfile;
  accounts: BankAccount[];
  devices: DeviceSession[];
  alerts: SecurityAlert[];
  transactions: Transaction[];
  collectRequests: CollectRequest[];
  balanceRevealed: boolean;
  onRequestBalanceReveal: () => void;
  onHideBalance: () => void;
  onNavigate: (screen: ScreenId, sendMode?: SendMode) => void;
  onSelectTransaction: (txn: Transaction) => void;
  isLoading: boolean;
  hasError: boolean;
  onRetryLoad: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  lang,
  accounts,
  devices,
  alerts,
  transactions,
  collectRequests,
  balanceRevealed,
  onRequestBalanceReveal,
  onHideBalance,
  onNavigate,
  onSelectTransaction,
  isLoading,
  hasError,
  onRetryLoad,
}) => {
  const t = getStrings(lang);
  const primaryAccount = accounts.find((a) => a.isPrimary) || accounts[0];
  const security = computeSecuritySummary(accounts, devices, alerts);
  const pendingCollects = collectRequests.filter((c) => c.status === 'pending');

  const securityCardTone =
    security.level === 'risk'
      ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/80'
      : security.level === 'review'
        ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/70'
        : 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/70';

  const quickActions: {
    id: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      id: 'scan',
      label: t.home.scanPay,
      Icon: QrCode,
      onClick: () => onNavigate('scan'),
    },
    {
      id: 'contact',
      label: t.home.payContact,
      Icon: Users,
      onClick: () => onNavigate('send', 'contact'),
    },
    {
      id: 'upi',
      label: t.home.payUpi,
      Icon: AtSign,
      onClick: () => onNavigate('send', 'upi'),
    },
    {
      id: 'bank',
      label: t.home.bankTransfer,
      Icon: Building2,
      onClick: () => onNavigate('send', 'bank'),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Primary Bank Balance & Account Card */}
      <section
        aria-label={t.home.primaryAccount}
        className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 sm:p-5"
      >
        {primaryAccount ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <BankEmblem bankCode={primaryAccount.bankCode} />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.home.primaryAccount}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {primaryAccount.bankName}{' '}
                    <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                      {maskAccountNumber(primaryAccount.accountNumberFull)}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('banks')}
                className="min-h-[44px] px-2.5 text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                {lang === 'hi' ? 'बदलें' : 'Switch'}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
              <div>
                {balanceRevealed ? (
                  <div>
                    <p className="text-2xl font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
                      {formatInr(primaryAccount.balance)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono truncate">
                      {primaryAccount.upiIds[0]}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-semibold font-mono tracking-wider text-slate-400 dark:text-slate-500 select-none">
                      ₹ ••••••
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 mt-0.5">
                      <Lock className="w-3 h-3" />
                      <span>{t.home.pinRequiredNote}</span>
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={balanceRevealed ? onHideBalance : onRequestBalanceReveal}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                {balanceRevealed ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>{t.home.hideBalance}</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>{t.home.checkBalance}</span>
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {lang === 'hi' ? 'कोई बैंक खाता लिंक नहीं है' : 'No bank account linked yet'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('banks')}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[#0F4C81] text-white text-xs font-medium"
            >
              {t.banks.addBank}
            </button>
          </div>
        )}
      </section>

      {/* Flagship Differentiator: Number Security & Linkage Center Card */}
      <section
        aria-label={t.home.securityCardTitle}
        className={`rounded-2xl border p-4 sm:p-5 transition-colors ${securityCardTone}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center shrink-0 text-[#0F4C81] dark:text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold font-display text-slate-900 dark:text-slate-100 leading-snug">
                {t.home.securityCardTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                {accounts.length} {lang === 'hi' ? 'बैंक' : 'banks'} ·{' '}
                {security.otherActiveDevicesCount}{' '}
                {lang === 'hi' ? 'अन्य डिवाइस' : 'other active device'} ·{' '}
                {security.unresolvedAlertsCount} {lang === 'hi' ? 'अलर्ट' : 'alerts'}
              </p>
            </div>
          </div>
          <SecurityBadge level={security.level} lang={lang} size="sm" />
        </div>

        <p className="text-[13px] text-slate-700 dark:text-slate-200 mt-3 leading-relaxed">
          {security.level === 'risk'
            ? lang === 'hi'
              ? 'आपके नंबर से 1 अनजान बैंक खाता जुड़ा है। तुरंत जांचें और यदि यह आप नहीं हैं तो रिपोर्ट करें।'
              : '1 unrecognized bank account is linked to your number. Review and report if this was not you.'
            : security.level === 'review'
              ? lang === 'hi'
                ? 'आपके नंबर पर एक अतिरिक्त सक्रिय डिवाइस या बैंक लिंकेज की समीक्षा आवश्यक है।'
                : 'An additional active device or multiple bank linkages need your quick review.'
              : lang === 'hi'
                ? 'आपके नंबर से जुड़े सभी बैंक खाते और डिवाइस सत्यापित हैं।'
                : 'All bank accounts and devices linked to your mobile number are verified.'}
        </p>

        <button
          type="button"
          onClick={() => onNavigate('security')}
          className="mt-3.5 w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium flex items-center justify-between hover:opacity-95 active:scale-[0.99] transition-all"
        >
          <span>{t.home.securityCardCta}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </section>

      {/* Quick Actions */}
      <section aria-label={t.home.quickActions}>
        <h2 className="text-sm font-semibold font-display text-slate-800 dark:text-slate-200 mb-2.5">
          {t.home.quickActions}
        </h2>
        <div className="grid grid-cols-4 gap-2.5">
          {quickActions.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              className="min-h-[84px] p-2.5 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 hover:border-[#0F4C81]/40 dark:hover:border-blue-500/40 active:scale-[0.97] flex flex-col items-center justify-center gap-2 text-center transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
                <action.Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200 leading-tight line-clamp-2">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Pending Collect Requests Banner */}
      {pendingCollects.length > 0 && (
        <section
          aria-label={t.home.collectPending}
          className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {pendingCollects.length} {t.home.collectPending}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                {pendingCollects[0].requesterName} · {formatInr(pendingCollects[0].amount, false)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('collect')}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors"
          >
            {t.home.reviewRequest}
          </button>
        </section>
      )}

      {/* Recent Transactions */}
      <section aria-label={t.home.recentTransactions}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-semibold font-display text-slate-800 dark:text-slate-200">
            {t.home.recentTransactions}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="min-h-[44px] px-2 text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            {t.home.viewAll}
          </button>
        </div>

        {isLoading ? (
          <SkeletonList count={3} />
        ) : hasError ? (
          <ErrorState
            title={t.history.errorTitle}
            description={t.history.errorDesc}
            retryLabel={t.history.retry}
            onRetry={onRetryLoad}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            title={t.history.emptyTitle}
            description={t.history.emptyDesc}
          />
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
            {transactions.slice(0, 4).map((txn) => (
              <TransactionRow
                key={txn.id}
                transaction={txn}
                lang={lang}
                onSelect={onSelectTransaction}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
