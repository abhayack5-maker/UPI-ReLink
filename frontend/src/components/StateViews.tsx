import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 flex items-center gap-3.5 animate-pulse"
        >
          <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
          <div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-800 shrink-0" />
        </div>
      ))}
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => {
  return (
    <div className="py-10 px-6 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 mb-3">
        <Inbox className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium hover:opacity-95 transition-opacity"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const ErrorState: React.FC<{
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
}> = ({ title, description, retryLabel, onRetry }) => {
  return (
    <div
      className="py-10 px-6 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70 text-center flex flex-col items-center"
      role="alert"
    >
      <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-700 dark:text-rose-300 mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-xs leading-relaxed">
        {description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
      >
        <RefreshCw className="w-4 h-4" />
        <span>{retryLabel}</span>
      </button>
    </div>
  );
};
