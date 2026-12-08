import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Info,
  Trash2,
} from 'lucide-react';
import { BankAccount, Language } from '../types';
import { BankEmblem } from './BankEmblem';
import { maskAccountNumber } from '../utils/formatters';
import { getStrings } from '../i18n/strings';

interface AccountCardProps {
  account: BankAccount;
  lang: Language;
  isRevealed: boolean;
  onRequestReveal: (accountId: string) => void;
  onHideReveal: (accountId: string) => void;
  onViewDetails: (account: BankAccount) => void;
  onRemove?: (account: BankAccount) => void;
  onReport?: (account: BankAccount) => void;
  onSetPrimary?: (account: BankAccount) => void;
  mode?: 'security' | 'bankManager';
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  lang,
  isRevealed,
  onRequestReveal,
  onHideReveal,
  onViewDetails,
  onRemove,
  onReport,
  onSetPrimary,
  mode = 'security',
}) => {
  const t = getStrings(lang);
  const isUnrecognized = !account.isRecognized && !account.isReported;

  const containerStyle = isUnrecognized
    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800/80'
    : account.isReported
      ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
      : 'bg-white dark:bg-[#131A26] border-slate-200 dark:border-slate-800';

  return (
    <div className={`rounded-2xl border p-4 transition-colors ${containerStyle}`}>
      {isUnrecognized && (
        <div className="flex items-start gap-2 mb-3 pb-3 border-b border-rose-200/80 dark:border-rose-800/60 text-xs font-medium text-rose-800 dark:text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <span>
            {lang === 'hi'
              ? 'यह खाता हाल ही में जुड़ा है और अभी तक आपके द्वारा सत्यापित नहीं है।'
              : 'Recently linked account not yet confirmed by you.'}
          </span>
        </div>
      )}

      {account.isReported && (
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-amber-800 dark:text-amber-300">
          <Flag className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lang === 'hi'
              ? 'रिपोर्ट किया गया — UPI लिंकेज अस्थायी रूप से रोकी गई'
              : 'Reported — UPI linkage frozen for review'}
          </span>
        </div>
      )}

      <div className="flex items-start gap-3.5">
        <BankEmblem bankCode={account.bankCode} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
              {account.bankName}
            </h3>
            {account.isPrimary && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.banks.primaryLabel}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              {isRevealed
                ? account.accountNumberFull
                : maskAccountNumber(account.accountNumberFull)}
            </span>
            <button
              type="button"
              onClick={() =>
                isRevealed ? onHideReveal(account.id) : onRequestReveal(account.id)
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline min-h-[32px] px-1 -mx-1"
            >
              {isRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'छिपाएँ' : 'Hide'}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'देखें' : 'Reveal'}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
            <p className="truncate font-mono">{account.upiIds.join(' · ')}</p>
            <p className="tabular-nums">
              {lang === 'hi' ? 'जुड़ा:' : 'Linked'} {account.linkedDate} · {account.branch}
            </p>
          </div>
        </div>
      </div>

      {/* Action bar with >= 48px touch targets */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onViewDetails(account)}
          className="min-h-[48px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{t.security.actions.viewDetails}</span>
        </button>

        {mode === 'bankManager' && !account.isPrimary && !account.isReported && onSetPrimary && (
          <button
            type="button"
            onClick={() => onSetPrimary(account)}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 hover:bg-[#0F4C81]/15 text-xs font-medium text-[#0F4C81] dark:text-blue-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t.banks.setPrimary}</span>
          </button>
        )}

        {onRemove && !account.isPrimary && (
          <button
            type="button"
            onClick={() => onRemove(account)}
            className="min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.security.actions.remove}</span>
          </button>
        )}

        {onReport && !account.isPrimary && !account.isReported && (
          <button
            type="button"
            onClick={() => onReport(account)}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-medium text-rose-800 dark:text-rose-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ml-auto"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{t.security.actions.notMeReport}</span>
          </button>
        )}
      </div>
    </div>
  );
};
