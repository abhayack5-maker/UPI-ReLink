import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Language, Transaction } from '../types';
import { getStrings } from '../i18n/strings';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState, ErrorState, SkeletonList } from '../components/StateViews';

interface HistoryScreenProps {
  lang: Language;
  transactions: Transaction[];
  onSelectTransaction: (txn: Transaction) => void;
  isLoading: boolean;
  hasError: boolean;
  onRetryLoad: () => void;
}

type TypeFilter = 'all' | 'sent' | 'received' | 'failed';
type DateFilter = 'all' | 'week' | 'month';

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  lang,
  transactions,
  onSelectTransaction,
  isLoading,
  hasError,
  onRetryLoad,
}) => {
  const t = getStrings(lang);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (typeFilter === 'sent' && (txn.direction !== 'sent' || txn.status === 'failed')) {
        return false;
      }
      if (typeFilter === 'received' && (txn.direction !== 'received' || txn.status === 'failed')) {
        return false;
      }
      if (typeFilter === 'failed' && txn.status !== 'failed') {
        return false;
      }
      if (dateFilter === 'week') {
        const dayDiff = Math.abs(
          (new Date('2026-11-30').getTime() - new Date(txn.isoDate).getTime()) /
            (1000 * 60 * 60 * 24)
        );
        if (dayDiff > 7) return false;
      }
      if (dateFilter === 'month' && !txn.isoDate.startsWith('2026-11')) {
        return false;
      }
      if (!q) return true;
      return (
        txn.counterpartyName.toLowerCase().includes(q) ||
        txn.counterpartyUpi.toLowerCase().includes(q) ||
        txn.utr.toLowerCase().includes(q)
      );
    });
  }, [transactions, query, typeFilter, dateFilter]);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
        {t.history.title}
      </h1>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.history.searchPlaceholder}
          className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
        />
      </div>

      {/* Type Filter Buttons */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
        {(['all', 'sent', 'received', 'failed'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setTypeFilter(f)}
            className={`min-h-[44px] px-2 rounded-lg text-xs font-medium transition-colors truncate ${
              typeFilter === f
                ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.history.filters[f]}
          </button>
        ))}
      </div>

      {/* Date Range Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'week', 'month'] as const).map((df) => (
          <button
            key={df}
            type="button"
            onClick={() => setDateFilter(df)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              dateFilter === df
                ? 'bg-[#0F4C81] dark:bg-blue-600 border-[#0F4C81] dark:border-blue-600 text-white'
                : 'bg-white dark:bg-[#131A26] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.history.dateFilters[df]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonList count={5} />
      ) : hasError ? (
        <ErrorState
          title={t.history.errorTitle}
          description={t.history.errorDesc}
          retryLabel={t.history.retry}
          onRetry={onRetryLoad}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t.history.emptyTitle}
          description={t.history.emptyDesc}
          actionLabel={lang === 'hi' ? 'फ़िल्टर साफ़ करें' : 'Reset filters'}
          onAction={() => {
            setQuery('');
            setTypeFilter('all');
            setDateFilter('all');
          }}
        />
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
          {filtered.map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              lang={lang}
              onSelect={onSelectTransaction}
            />
          ))}
        </div>
      )}
    </div>
  );
};
