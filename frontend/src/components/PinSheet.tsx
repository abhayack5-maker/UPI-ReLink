import React, { useEffect, useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { Language } from '../types';
import { getStrings } from '../i18n/strings';

interface PinSheetProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  expectedPin: string;
  mode?: 'payment' | 'reveal';
  contextTitle?: string;
  contextSubtitle?: string;
  lang: Language;
}

export const PinSheet: React.FC<PinSheetProps> = ({
  open,
  onClose,
  onVerified,
  expectedPin,
  mode = 'payment',
  contextTitle,
  contextSubtitle,
  lang,
}) => {
  const t = getStrings(lang);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
    }
  }, [open]);

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      setTimeout(() => {
        if (next === expectedPin) {
          onVerified();
          onClose();
        } else {
          setError(t.pin.incorrectPin);
          setPin('');
        }
      }, 120);
    }
  };

  const handleBackspace = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const title =
    contextTitle ||
    (mode === 'reveal' ? t.pin.verifyRevealTitle : t.pin.enterTitle);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      subtitle={contextSubtitle || t.pin.demoHint}
    >
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <Lock className="w-3.5 h-3.5 text-[#0F4C81] dark:text-blue-400" />
          <span>{t.home.pinRequiredNote}</span>
        </div>

        {/* Masked PIN Dots - Never display the actual PIN */}
        <div
          className="flex items-center justify-center gap-4 mb-3"
          aria-label={`Entered ${pin.length} of 4 digits`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                  error
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30'
                    : filled
                      ? 'border-[#0F4C81] dark:border-blue-400 bg-[#0F4C81]/5 dark:bg-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full transition-transform ${
                    filled
                      ? 'bg-slate-900 dark:bg-slate-100 scale-100'
                      : 'bg-transparent scale-0'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mb-3 text-center">
            {error}
          </p>
        ) : (
          <div className="h-4 mb-3" />
        )}

        {mode === 'reveal' && (
          <button
            type="button"
            onClick={() => {
              onVerified();
              onClose();
            }}
            className="w-full min-h-[48px] mb-4 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors"
          >
            <Fingerprint className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
            <span>{t.pin.useBiometric}</span>
          </button>
        )}

        {/* Secure Numeric Keypad - minimum 48px touch targets */}
        <div className="grid grid-cols-3 gap-2.5 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.97] text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 transition-all"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t.pin.cancel}
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.97] text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 transition-all"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="min-h-[52px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.97] transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};
