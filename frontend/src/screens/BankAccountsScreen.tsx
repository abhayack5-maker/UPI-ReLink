import React, { useState } from 'react';
import { CheckCircle2, Plus, ShieldCheck } from 'lucide-react';
import { BankAccount, DiscoverableBank, Language } from '../types';
import { DISCOVERABLE_BANKS } from '../data/mockData';
import { getStrings } from '../i18n/strings';
import { maskAccountNumber } from '../utils/formatters';
import { AccountCard } from '../components/AccountCard';
import { BankEmblem } from '../components/BankEmblem';
import { BottomSheet } from '../components/BottomSheet';
import { EmptyState, ErrorState, SkeletonList } from '../components/StateViews';

interface BankAccountsScreenProps {
  lang: Language;
  accounts: BankAccount[];
  revealedAccountIds: string[];
  onRequestAccountReveal: (accountId: string) => void;
  onHideAccountReveal: (accountId: string) => void;
  onSetPrimary: (accountId: string) => void;
  onRemoveAccount: (accountId: string) => void;
  onAddBankAccount: (bank: DiscoverableBank) => void;
  isLoading: boolean;
  hasError: boolean;
  onRetryLoad: () => void;
}

export const BankAccountsScreen: React.FC<BankAccountsScreenProps> = ({
  lang,
  accounts,
  revealedAccountIds,
  onRequestAccountReveal,
  onHideAccountReveal,
  onSetPrimary,
  onRemoveAccount,
  onAddBankAccount,
  isLoading,
  hasError,
  onRetryLoad,
}) => {
  const t = getStrings(lang);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [selectedDiscoverBank, setSelectedDiscoverBank] =
    useState<DiscoverableBank | null>(null);
  const [detailAccount, setDetailAccount] = useState<BankAccount | null>(null);
  const [removeTarget, setRemoveTarget] = useState<BankAccount | null>(null);

  const availableToAdd = DISCOVERABLE_BANKS.filter(
    (b) => !accounts.some((a) => a.bankCode === b.bankCode)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
            {t.banks.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.banks.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedDiscoverBank(null);
            setAddSheetOpen(true);
          }}
          className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.banks.addBank}</span>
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
      ) : accounts.length === 0 ? (
        <EmptyState
          title={lang === 'hi' ? 'कोई बैंक खाता नहीं' : 'No bank accounts linked'}
          description={
            lang === 'hi'
              ? 'UPI भुगतान शुरू करने के लिए अपना बैंक खाता जोड़ें।'
              : 'Add a bank account linked to your mobile number to start using UPI.'
          }
          actionLabel={t.banks.addBank}
          onAction={() => setAddSheetOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {accounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              lang={lang}
              mode="bankManager"
              isRevealed={revealedAccountIds.includes(acc.id)}
              onRequestReveal={onRequestAccountReveal}
              onHideReveal={onHideAccountReveal}
              onViewDetails={setDetailAccount}
              onSetPrimary={(a) => onSetPrimary(a.id)}
              onRemove={setRemoveTarget}
            />
          ))}
        </div>
      )}

      {/* Add New Bank Account Bottom Sheet */}
      <BottomSheet
        open={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        title={t.banks.discoverTitle}
        subtitle={t.banks.discoverSubtitle}
      >
        {selectedDiscoverBank ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-3">
              <BankEmblem bankCode={selectedDiscoverBank.bankCode} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {selectedDiscoverBank.bankName}
                </p>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                  {maskAccountNumber(selectedDiscoverBank.discoveredAccountFull)} ·{' '}
                  {selectedDiscoverBank.ifsc}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'hi'
                      ? 'पंजीकृत मोबाइल नंबर से खाता मिला'
                      : 'Account matched to your registered mobile'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedDiscoverBank(null)}
                className="flex-1 min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                {lang === 'hi' ? 'पीछे' : 'Back'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddBankAccount(selectedDiscoverBank);
                  setAddSheetOpen(false);
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium"
              >
                {t.banks.linkConfirm}
              </button>
            </div>
          </div>
        ) : availableToAdd.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300 py-4 text-center">
            {lang === 'hi'
              ? 'सभी उपलब्ध डेमो बैंक पहले से जुड़े हुए हैं।'
              : 'All available demo banks are already linked to your profile.'}
          </p>
        ) : (
          <div className="space-y-2">
            {availableToAdd.map((bank) => (
              <button
                key={bank.bankCode}
                type="button"
                onClick={() => setSelectedDiscoverBank(bank)}
                className="w-full min-h-[60px] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center gap-3 text-left transition-colors"
              >
                <BankEmblem bankCode={bank.bankCode} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {bank.bankName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {bank.branch}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </BottomSheet>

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
                {lang === 'hi' ? 'UPI ID' : 'UPI ID(s)'}
              </span>
              <span className="font-mono text-xs text-right">
                {detailAccount.upiIds.join(', ')}
              </span>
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

      {/* Remove Account Confirmation Bottom Sheet */}
      <BottomSheet
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={
          lang === 'hi'
            ? 'क्या यह बैंक खाता हटाएँ?'
            : 'Remove this bank account?'
        }
      >
        {removeTarget && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70">
              {lang === 'hi'
                ? `${removeTarget.bankName} को हटाने से इस खाते पर UPI भुगतान और AutoPay बंद हो जाएँगे। आप बाद में इसे फिर से जोड़ सकते हैं।`
                : `Removing ${removeTarget.bankName} unlinks its UPI IDs and stops recurring AutoPay mandates on it. You can re-link it anytime.`}
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                className="flex-1 min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                {t.pin.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemoveAccount(removeTarget.id);
                  setRemoveTarget(null);
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-rose-600 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.security.actions.remove}</span>
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
