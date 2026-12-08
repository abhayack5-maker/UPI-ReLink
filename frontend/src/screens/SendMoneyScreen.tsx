
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Building2,
  CheckCircle2,
  Search,
  Users,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

import { BankAccount, Contact, Language, SendMode } from '../types';
import { getStrings } from '../i18n/strings';
import { formatInr, maskAccountNumber } from '../utils/formatters';
import { BankEmblem } from '../components/BankEmblem';
import { EmptyState } from '../components/StateViews';
import {
  checkBeneficiaryRisk,
  BeneficiaryRiskResponse,
} from '../utils/api';

interface SendMoneyScreenProps {
  lang: Language;
  initialMode: SendMode;
  contacts: Contact[];
  accounts: BankAccount[];
  prefillRecipient?: { name: string; upi: string } | null;
  onBack: () => void;

  onInitiatePinPayment: (payload: {
    recipientName: string;
    recipientUpi: string;
    recipientPhone: string;
    amount: number;
    note: string;
    bankAccountId: string;
    warningConfirmed: boolean;
    beneficiaryNameMatch: boolean | null;
    upiProviderVerified: boolean | null;
    recipientConfirmed: boolean | null;
  }) => void;
}

export const SendMoneyScreen: React.FC<SendMoneyScreenProps> = ({
  lang,
  initialMode,
  contacts,
  accounts,
  prefillRecipient,
  onBack,
  onInitiatePinPayment,
}) => {
  const t = getStrings(lang);

  const activeAccounts = accounts.filter((a) => !a.isReported);
  const primary =
    activeAccounts.find((a) => a.isPrimary) || activeAccounts[0];

  const [mode, setMode] = useState<SendMode>(initialMode);
  const [query, setQuery] = useState('');
  const [directUpi, setDirectUpi] = useState('');
  const [bankAccNo, setBankAccNo] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankHolder, setBankHolder] = useState('');

  const [selectedRecipient, setSelectedRecipient] = useState<{
    name: string;
    upi: string;
    phone: string;
  } | null>(
    prefillRecipient
      ? { ...prefillRecipient, phone: '' }
      : null
  );

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedBankId, setSelectedBankId] = useState(
    primary?.id || ''
  );

  // Beneficiary risk-check states
  const [riskResult, setRiskResult] =
    useState<BeneficiaryRiskResponse | null>(null);

  const [riskLoading, setRiskLoading] = useState(false);
  const [riskError, setRiskError] = useState('');
  const [riskRetryCount, setRiskRetryCount] = useState(0);

  // User confirmation for WARN decision
  const [warningConfirmed, setWarningConfirmed] = useState(false);

  // Simulated verification inputs for VERIFY decision
  const [verificationInputs, setVerificationInputs] = useState({
    beneficiaryNameMatch: false,
    upiProviderVerified: false,
    recipientConfirmed: false,
  });

  // Automatically check beneficiary when a recipient is selected
  useEffect(() => {
    const mobileNumber = selectedRecipient?.phone;

    setRiskResult(null);
    setRiskError('');
    setWarningConfirmed(false);

    setVerificationInputs({
      beneficiaryNameMatch: false,
      upiProviderVerified: false,
      recipientConfirmed: false,
    });

    if (!mobileNumber) {
      setRiskLoading(false);
      return;
    }

    let cancelled = false;

    const fetchRisk = async () => {
      setRiskLoading(true);

      try {
        const result = await checkBeneficiaryRisk(mobileNumber);

        if (!cancelled) {
          setRiskResult(result);
        }
      } catch (error) {
        if (!cancelled) {
          setRiskError(
            error instanceof Error
              ? error.message
              : 'Unable to check beneficiary risk.'
          );
        }
      } finally {
        if (!cancelled) {
          setRiskLoading(false);
        }
      }
    };

    fetchRisk();

    return () => {
      cancelled = true;
    };
  }, [selectedRecipient?.phone, riskRetryCount]);

  const filteredContacts = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return contacts;

    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.upiId.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [contacts, query]);

  // Handle direct UPI ID or mobile number
  const handleProceedDirectUpi = () => {
    const clean = directUpi.trim();
    if (!clean) return;

    const digits = clean.replace(/\D/g, '');

    const phoneDigits =
      digits.length === 12 && digits.startsWith('91')
        ? digits.slice(2)
        : digits;

    const isPhone = /^[6-9]\d{9}$/.test(phoneDigits);

    setSelectedRecipient({
      name: isPhone
        ? `+91 ${phoneDigits}`
        : clean.split('@')[0],
      upi: isPhone
        ? `${phoneDigits}@upi`
        : clean,
      phone: isPhone ? phoneDigits : '',
    });
  };

  // Handle bank transfer
  const handleProceedBank = () => {
    if (
      !bankAccNo.trim() ||
      !bankIfsc.trim() ||
      !bankHolder.trim()
    ) {
      return;
    }

    setSelectedRecipient({
      name: bankHolder.trim(),
      upi: `A/c ••${bankAccNo.slice(-4)} · ${bankIfsc.toUpperCase()}`,
      phone: '',
    });
  };

  const riskDecision = riskResult?.risk_result.decision;

  const verificationComplete =
    verificationInputs.beneficiaryNameMatch &&
    verificationInputs.upiProviderVerified &&
    verificationInputs.recipientConfirmed;

  const riskAllowsPayment =
    riskDecision === 'ALLOW' ||
    (riskDecision === 'WARN' && warningConfirmed) ||
    (riskDecision === 'VERIFY' && verificationComplete);

  const updateVerification = (
    field: keyof typeof verificationInputs,
    value: boolean
  ) => {
    setVerificationInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Selected recipient screen
  if (selectedRecipient) {
    const parsedAmount = parseFloat(amount);

    const validAmount =
      Number.isFinite(parsedAmount) && parsedAmount > 0;

    const valid =
      validAmount && Boolean(selectedBankId);

    const canProceed =
      valid &&
      Boolean(selectedRecipient.phone) &&
      !riskLoading &&
      !riskError &&
      riskAllowsPayment;

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedRecipient(null)}
          className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {lang === 'hi'
              ? 'प्राप्तकर्ता बदलें'
              : 'Change recipient'}
          </span>
        </button>

        <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">

          {/* Recipient information */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 font-display font-bold text-sm flex items-center justify-center shrink-0">
              {selectedRecipient.name
                .split(' ')
                .slice(0, 2)
                .map((x) => x[0])
                .join('')
                .toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {selectedRecipient.name}
              </p>

              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {selectedRecipient.upi}
              </p>
            </div>
          </div>

          {/* Beneficiary security check */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F4C81] dark:text-blue-400" />

                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  UPI-ReLink Security Check
                </p>
              </div>

              {riskLoading && (
                <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
              )}
            </div>

            {/* No mobile number */}
            {!selectedRecipient.phone && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                A 10-digit mobile number is required for beneficiary risk checking. Select a saved contact or enter a mobile number instead of a UPI ID. Bank-transfer entries cannot use this beneficiary check.
              </p>
            )}

            {/* Loading */}
            {riskLoading && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Checking beneficiary history and current UPI association...
              </p>
            )}

            {/* Error */}
            {Boolean(riskError) && (
              <div className="space-y-2">
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {riskError}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setRiskRetryCount((prev) => prev + 1)
                  }
                  className="text-xs font-semibold text-[#0F4C81] dark:text-blue-400 underline"
                >
                  Retry security check
                </button>
              </div>
            )}

            {/* Risk response */}
            {riskResult && (
              <div className="space-y-3">

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Decision:
                  </span>

                  <span className="text-xs font-bold px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    {riskResult.risk_result.decision}
                  </span>

                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Risk: {riskResult.risk_result.risk_level}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {riskResult.risk_result.reason}
                </p>

                <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    UPI Association Change
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {riskResult.change_result.message}
                  </p>
                </div>

                {/* ALLOW */}
                {riskDecision === 'ALLOW' && (
                  <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    No historical association conflict detected.
                  </div>
                )}

                {/* WARN */}
                {riskDecision === 'WARN' && (
                  <label className="flex items-start gap-2 cursor-pointer text-xs text-amber-700 dark:text-amber-300">
                    <input
                      type="checkbox"
                      checked={warningConfirmed}
                      onChange={(e) =>
                        setWarningConfirmed(e.target.checked)
                      }
                      className="mt-0.5"
                    />

                    <span>
                      I have reviewed the UPI association warning and want to continue with this simulated payment.
                    </span>
                  </label>
                )}

                {/* BLOCK */}
                {riskDecision === 'BLOCK' && (
                  <div className="flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" />

                    <span>
                      Payment blocked because no current UPI association was found.
                    </span>
                  </div>
                )}

                {/* VERIFY */}
                {riskDecision === 'VERIFY' && (
                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-3">

                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Beneficiary Ownership Verification
                      </p>

                      <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1">
                        Demo verification inputs only. These selections do not contact a real UPI provider or independently verify ownership.
                      </p>
                    </div>

                    <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verificationInputs.beneficiaryNameMatch}
                        onChange={(e) =>
                          updateVerification(
                            'beneficiaryNameMatch',
                            e.target.checked
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        Beneficiary name match confirmed (demo input)
                      </span>
                    </label>

                    <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verificationInputs.upiProviderVerified}
                        onChange={(e) =>
                          updateVerification(
                            'upiProviderVerified',
                            e.target.checked
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        Simulated UPI provider verification passed
                      </span>
                    </label>

                    <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verificationInputs.recipientConfirmed}
                        onChange={(e) =>
                          updateVerification(
                            'recipientConfirmed',
                            e.target.checked
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        Recipient confirmation completed (demo input)
                      </span>
                    </label>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {verificationComplete
                        ? 'All three demo verification inputs are selected.'
                        : 'Complete all three demo inputs to continue.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Amount */}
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

            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              {[200, 500, 1000, 2000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium tabular-nums text-slate-800 dark:text-slate-200 transition-colors"
                >
                  +{formatInr(preset, false)}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.send.notePlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />

          {/* Bank account selection */}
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

          {/* Proceed button */}
          <button
            type="button"
            disabled={!canProceed}
            onClick={() =>
              onInitiatePinPayment({
                recipientName: selectedRecipient.name,
                recipientUpi: selectedRecipient.upi,
                recipientPhone: selectedRecipient.phone,
                amount: parsedAmount,
                note,
                bankAccountId: selectedBankId,
                warningConfirmed,
                beneficiaryNameMatch:
                  riskDecision === 'VERIFY'
                    ? verificationInputs.beneficiaryNameMatch
                    : null,
                upiProviderVerified:
                  riskDecision === 'VERIFY'
                    ? verificationInputs.upiProviderVerified
                    : null,
                recipientConfirmed:
                  riskDecision === 'VERIFY'
                    ? verificationInputs.recipientConfirmed
                    : null,
              })
            }
            className="w-full min-h-[52px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            {riskLoading
              ? 'Checking beneficiary...'
              : !selectedRecipient.phone
                ? 'Mobile number required'
                : !riskResult && !riskError
                  ? 'Waiting for security check...'
                  : riskDecision === 'BLOCK'
                    ? 'Payment blocked'
                    : riskDecision === 'WARN' && !warningConfirmed
                      ? 'Confirm warning to continue'
                      : riskDecision === 'VERIFY' && !verificationComplete
                        ? 'Complete verification to continue'
                        : `${t.send.payNow} ${validAmount ? `· ${formatInr(parsedAmount, false)}` : ''}`}
          </button>
        </div>
      </div>
    );
  }

  // Recipient selection screen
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
          {t.send.title}
        </h1>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
        {[
          {
            id: 'contact' as const,
            label: t.home.payContact,
            Icon: Users,
          },
          {
            id: 'upi' as const,
            label: t.home.payUpi,
            Icon: AtSign,
          },
          {
            id: 'bank' as const,
            label: t.home.bankTransfer,
            Icon: Building2,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`min-h-[44px] px-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 truncate transition-colors ${
              mode === tab.id
                ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <tab.Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Contact mode */}
      {mode === 'contact' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.send.searchPlaceholder}
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
          </div>

          {filteredContacts.length === 0 ? (
            <EmptyState
              title={
                lang === 'hi'
                  ? 'कोई संपर्क नहीं मिला'
                  : 'No contacts matched'
              }
              description={
                lang === 'hi'
                  ? 'नाम या UPI ID बदलें, या सीधे UPI ID से भुगतान करें।'
                  : 'Try another search or switch to Pay UPI ID.'
              }
            />
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
              {filteredContacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setSelectedRecipient({
                      name: c.name,
                      upi: c.upiId,
                      phone: c.phone.replace(/\D/g, '').slice(-10),
                    })
                  }
                  className="w-full min-h-[64px] px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 font-display font-semibold text-xs flex items-center justify-center shrink-0">
                    {c.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {c.name}
                    </p>

                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {c.upiId}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Direct UPI mode */}
      {mode === 'upi' && (
        <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
            {t.send.orEnterUpi}
          </label>

          <input
            type="text"
            value={directUpi}
            onChange={(e) => setDirectUpi(e.target.value)}
            placeholder={t.send.enterUpiPlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100"
          />

          <button
            type="button"
            disabled={!directUpi.trim()}
            onClick={handleProceedDirectUpi}
            className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium"
          >
            {t.send.verifyAndContinue}
          </button>
        </div>
      )}

      {/* Bank transfer mode */}
      {mode === 'bank' && (
        <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <input
            type="text"
            inputMode="numeric"
            value={bankAccNo}
            onChange={(e) =>
              setBankAccNo(e.target.value.replace(/\D/g, ''))
            }
            placeholder={t.send.bankAccountPlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100"
          />

          <input
            type="text"
            value={bankIfsc}
            onChange={(e) =>
              setBankIfsc(e.target.value.toUpperCase())
            }
            placeholder={t.send.ifscPlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100"
          />

          <input
            type="text"
            value={bankHolder}
            onChange={(e) => setBankHolder(e.target.value)}
            placeholder={t.send.recipientNamePlaceholder}
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />

          <button
            type="button"
            disabled={!bankAccNo || !bankIfsc || !bankHolder}
            onClick={handleProceedBank}
            className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium"
          >
            {t.send.verifyAndContinue}
          </button>
        </div>
      )}
    </div>
  );
};
