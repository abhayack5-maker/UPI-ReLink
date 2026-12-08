import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, QrCode, ScanLine, ShieldCheck } from 'lucide-react';
import { BankAccount, Language, MerchantQrPreset } from '../types';
import { MERCHANT_QR_PRESETS } from '../data/mockData';
import { getStrings } from '../i18n/strings';
import { formatInr, maskAccountNumber } from '../utils/formatters';
import { BankEmblem } from '../components/BankEmblem';

interface ScanPayScreenProps {
  lang: Language;
  accounts: BankAccount[];
  onBack: () => void;
  onInitiatePinPayment: (payload: {
    recipientName: string;
    recipientUpi: string;
    amount: number;
    note: string;
    bankAccountId: string;
  }) => void;
}

export const ScanPayScreen: React.FC<ScanPayScreenProps> = ({
  lang,
  accounts,
  onBack,
  onInitiatePinPayment,
}) => {
  const t = getStrings(lang);
  const activeAccounts = accounts.filter((a) => !a.isReported);
  const primary = activeAccounts.find((a) => a.isPrimary) || activeAccounts[0];

  const [selectedMerchant, setSelectedMerchant] = useState<MerchantQrPreset | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedBankId, setSelectedBankId] = useState(primary?.id || '');

  const handlePickMerchant = (m: MerchantQrPreset) => {
    setSelectedMerchant(m);
    setAmount(m.suggestedAmount ? String(m.suggestedAmount) : '');
    setNote(m.category);
  };

  if (selectedMerchant) {
    const parsedAmount = parseFloat(amount);
    const valid = !Number.isNaN(parsedAmount) && parsedAmount > 0 && Boolean(selectedBankId);

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedMerchant(null)}
          className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'hi' ? 'दूसरा QR चुनें' : 'Scan another QR'}</span>
        </button>

        <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.scan.merchantVerified}
              </p>
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedMerchant.name}
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedMerchant.upiId} · {selectedMerchant.city}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <QrCode className="w-5 h-5" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1.5">
              {t.send.amountLabel}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-500">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full min-h-[56px] pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-2xl font-bold font-display tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.send.notePlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t.send.payFrom}
            </p>
            <div className="space-y-2">
              {activeAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedBankId(acc.id)}
                  className={`w-full min-h-[56px] p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors ${
                    selectedBankId === acc.id
                      ? 'border-[#0F4C81] dark:border-blue-500 bg-[#0F4C81]/5 dark:bg-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BankEmblem bankCode={acc.bankCode} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {acc.bankName}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {maskAccountNumber(acc.accountNumberFull)}
                      </p>
                    </div>
                  </div>
                  {selectedBankId === acc.id && (
                    <CheckCircle2 className="w-5 h-5 text-[#0F4C81] dark:text-blue-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!valid}
            onClick={() =>
              onInitiatePinPayment({
                recipientName: selectedMerchant.name,
                recipientUpi: selectedMerchant.upiId,
                amount: parsedAmount,
                note,
                bankAccountId: selectedBankId,
              })
            }
            className="w-full min-h-[52px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            {t.send.payNow} {valid ? `· ${formatInr(parsedAmount, false)}` : ''}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
            {t.scan.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.scan.subtitle}</p>
        </div>
      </div>

      {/* Simulated QR Camera Viewfinder */}
      <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-col items-center justify-center relative overflow-hidden min-h-[220px] border border-slate-800">
        <div className="w-40 h-40 rounded-2xl border-2 border-blue-400/80 flex flex-col items-center justify-center gap-2 bg-slate-800/60">
          <ScanLine className="w-10 h-10 text-blue-300" />
          <span className="text-[11px] text-slate-300 text-center px-3">
            {lang === 'hi' ? 'UPI QR फ़्रेम' : 'Align BharatQR / UPI QR'}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-4 text-center">
          {t.scan.simulateHint}
        </p>
      </div>

      {/* Instant Simulated Merchant QR Presets */}
      <div className="space-y-2.5">
        {MERCHANT_QR_PRESETS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handlePickMerchant(m)}
            className="w-full min-h-[64px] p-4 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 hover:border-[#0F4C81]/50 text-left flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {m.name}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                  {m.upiId} · {m.category}
                </p>
              </div>
            </div>
            {m.suggestedAmount && (
              <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
                {formatInr(m.suggestedAmount, false)}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
