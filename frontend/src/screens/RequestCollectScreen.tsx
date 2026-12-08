import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Send, XCircle } from 'lucide-react';
import { BankAccount, CollectRequest, Language } from '../types';
import { getStrings } from '../i18n/strings';
import { formatInr } from '../utils/formatters';
import { EmptyState } from '../components/StateViews';

interface RequestCollectScreenProps {
  lang: Language;
  collectRequests: CollectRequest[];
  accounts: BankAccount[];
  onBack: () => void;
  onApproveCollect: (request: CollectRequest, bankAccountId: string) => void;
  onDeclineCollect: (requestId: string) => void;
  onCreateRequest: (upiId: string, amount: number, note: string) => void;
}

export const RequestCollectScreen: React.FC<RequestCollectScreenProps> = ({
  lang,
  collectRequests,
  accounts,
  onBack,
  onApproveCollect,
  onDeclineCollect,
  onCreateRequest,
}) => {
  const t = getStrings(lang);
  const [tab, setTab] = useState<'incoming' | 'request'>('incoming');
  const [upiInput, setUpiInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [requestSentMsg, setRequestSentMsg] = useState('');

  const primary = accounts.find((a) => a.isPrimary && !a.isReported) || accounts[0];
  const incomingPending = collectRequests.filter(
    (c) => c.direction === 'incoming' && c.status === 'pending'
  );
  const outgoing = collectRequests.filter((c) => c.direction === 'outgoing');

  const handleSendRequest = () => {
    const amt = parseFloat(amountInput);
    if (!upiInput.trim() || Number.isNaN(amt) || amt <= 0) return;
    onCreateRequest(upiInput.trim(), amt, noteInput.trim() || 'Payment request');
    setRequestSentMsg(
      lang === 'hi'
        ? `${upiInput.trim()} को ${formatInr(amt, false)} का अनुरोध भेजा गया।`
        : `Collect request for ${formatInr(amt, false)} sent to ${upiInput.trim()}.`
    );
    setUpiInput('');
    setAmountInput('');
    setNoteInput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
          {t.collect.title}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setTab('incoming')}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-medium transition-colors ${
            tab === 'incoming'
              ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t.collect.incomingTab} ({incomingPending.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('request')}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-medium transition-colors ${
            tab === 'request'
              ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t.collect.requestTab}
        </button>
      </div>

      {tab === 'incoming' ? (
        <div className="space-y-3">
          {incomingPending.length === 0 ? (
            <EmptyState
              title={t.collect.noIncoming}
              description={
                lang === 'hi'
                  ? 'जब कोई आपसे UPI पर पैसे माँगेगा, तो वह अनुरोध यहाँ दिखेगा।'
                  : 'Any new UPI collect requests sent to your ID will appear here.'
              }
            />
          ) : (
            incomingPending.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {req.requesterName}
                    </h3>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {req.requesterUpi}
                    </p>
                  </div>
                  <p className="text-lg font-bold font-display tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                    {formatInr(req.amount)}
                  </p>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2">
                  <span>{req.note}</span>
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 tabular-nums shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    {req.expiresIn}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onDeclineCollect(req.id)}
                    className="flex-1 min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{t.collect.decline}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!primary}
                    onClick={() => primary && onApproveCollect(req, primary.id)}
                    className="flex-1 min-h-[48px] px-3 py-2 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.collect.approve}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
              {t.collect.requestFrom}
            </label>
            <input
              type="text"
              value={upiInput}
              onChange={(e) => setUpiInput(e.target.value)}
              placeholder="name@okicici"
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100"
            />
            <input
              type="number"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="₹ 500"
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={t.send.notePlaceholder}
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={!upiInput.trim() || !amountInput}
              onClick={handleSendRequest}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{t.collect.sendRequest}</span>
            </button>
            {requestSentMsg && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {requestSentMsg}
              </p>
            )}
          </div>

          {outgoing.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? 'भेजे गए अनुरोध' : 'Sent requests'}
              </p>
              {outgoing.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium font-mono text-slate-900 dark:text-slate-100">
                      {req.requesterUpi}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {req.note} · {req.expiresIn}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatInr(req.amount, false)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
