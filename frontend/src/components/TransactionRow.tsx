import React from 'react';
import { ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';
import { Language, Transaction } from '../types';
import { formatInr } from '../utils/formatters';

interface TransactionRowProps {
  transaction: Transaction;
  lang: Language;
  onSelect: (transaction: Transaction) => void;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  lang,
  onSelect,
}) => {
  const isReceived = transaction.direction === 'received';
  const isFailed = transaction.status === 'failed';

  const initials = transaction.counterpartyName
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const statusText = isFailed
    ? lang === 'hi'
      ? 'विफल'
      : 'Failed'
    : isReceived
      ? lang === 'hi'
        ? 'प्राप्त'
        : 'Received'
      : lang === 'hi'
        ? 'भेजा गया'
        : 'Sent';

  return (
    <button
      type="button"
      onClick={() => onSelect(transaction)}
      className="w-full min-h-[64px] px-4 py-3 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors"
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-xs font-semibold shrink-0 ${
          isFailed
            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
            : isReceived
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`}
      >
        {initials}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
          {transaction.counterpartyName}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
          {transaction.timestamp} · {transaction.bankName}
        </p>
      </div>

      <div className="text-right shrink-0">
        <p
          className={`text-sm font-semibold tabular-nums flex items-center justify-end gap-1 ${
            isFailed
              ? 'text-rose-600 dark:text-rose-400'
              : isReceived
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {isFailed ? (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          ) : isReceived ? (
            <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>
            {isReceived ? '+' : ''}
            {formatInr(transaction.amount)}
          </span>
        </p>
        <p
          className={`text-[11px] font-medium mt-0.5 ${
            isFailed
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {statusText}
        </p>
      </div>
    </button>
  );
};
