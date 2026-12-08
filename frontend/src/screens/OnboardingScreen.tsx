import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Cpu,
  Smartphone,
} from 'lucide-react';
import { Language } from '../types';
import { getStrings } from '../i18n/strings';

interface OnboardingScreenProps {
  lang: Language;
  initialPhone: string;
  onComplete: (newPin: string) => void;
  onExit: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  lang,
  initialPhone,
  onComplete,
  onExit,
}) => {
  const t = getStrings(lang);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [phoneDigits, setPhoneDigits] = useState(
    initialPhone.replace(/\D/g, '').slice(-10) || '9820451710'
  );
  const [otp, setOtp] = useState('482910');
  const [selectedSim, setSelectedSim] = useState<'sim1' | 'sim2'>('sim1');
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [pinError, setPinError] = useState('');

  const handleFinish = () => {
    if (pin1.length !== 4 || pin1 !== pin2) {
      setPinError(
        lang === 'hi'
          ? 'दोनों 4-अंकीय पिन मेल खाने चाहिए।'
          : 'Both 4-digit PINs must match.'
      );
      return;
    }
    onComplete(pin1);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={step === 1 ? onExit : () => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
          className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{step === 1 ? t.onboarding.exitDemo : lang === 'hi' ? 'पीछे' : 'Back'}</span>
        </button>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {lang === 'hi' ? `चरण ${step} / 4` : `Step ${step} of 4`}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= step
                ? 'bg-[#0F4C81] dark:bg-blue-500'
                : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        {step === 1 && (
          <>
            <div className="w-11 h-11 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
                {t.onboarding.step1Title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t.onboarding.step1Sub}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">
                {lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile number'}
              </label>
              <div className="flex items-center gap-2">
                <span className="min-h-[48px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono font-medium flex items-center text-slate-700 dark:text-slate-200">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  placeholder="98XXXXXXXX"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={phoneDigits.length !== 10}
              onClick={() => setStep(2)}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium hover:opacity-95 transition-opacity"
            >
              {t.onboarding.continue}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="w-11 h-11 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
                {t.onboarding.step2Title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t.onboarding.step2Sub} (+91 {phoneDigits.slice(0, 2)}XXX XXX{phoneDigits.slice(-2)})
              </p>
            </div>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full min-h-[52px] px-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-lg font-mono tracking-[0.4em] tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              aria-label="6-digit OTP"
            />
            <button
              type="button"
              disabled={otp.length < 6}
              onClick={() => setStep(3)}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium"
            >
              {t.onboarding.verifyOtp}
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="w-11 h-11 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
                {t.onboarding.step3Title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t.onboarding.step3Sub}
              </p>
            </div>
            <div className="space-y-2.5">
              {[
                {
                  id: 'sim1' as const,
                  carrier: 'Airtel eSIM (SIM 1)',
                  detail: `+91 ${phoneDigits.slice(0, 2)}XXX XXX${phoneDigits.slice(-2)} · Active`,
                },
                {
                  id: 'sim2' as const,
                  carrier: 'Jio 5G (SIM 2)',
                  detail: '+91 91XXX XXX42 · Secondary',
                },
              ].map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => setSelectedSim(sim.id)}
                  className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                    selectedSim === sim.id
                      ? 'border-[#0F4C81] dark:border-blue-500 bg-[#0F4C81]/5 dark:bg-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {sim.carrier}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {sim.detail}
                    </p>
                  </div>
                  {selectedSim === sim.id && (
                    <CheckCircle2 className="w-5 h-5 text-[#0F4C81] dark:text-blue-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'डिवाइस बाइंडिंग के बाद आप नंबर सुरक्षा केंद्र में सक्रिय डिवाइस देख पाएँगे।'
                : 'After binding, this device will appear as "This device" in your Number Security & Linkage Center.'}
            </div>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium"
            >
              {t.onboarding.bindSim}
            </button>
          </>
        )}

        {step === 4 && (
          <>
            <div className="w-11 h-11 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
                {t.onboarding.step4Title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {t.onboarding.step4Sub}
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                  {lang === 'hi' ? 'नया 4-अंकीय UPI पिन' : 'Enter 4-digit UPI PIN'}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin1}
                  onChange={(e) => {
                    setPinError('');
                    setPin1(e.target.value.replace(/\D/g, ''));
                  }}
                  placeholder="••••"
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-lg tracking-[0.5em] text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                  {lang === 'hi' ? 'UPI पिन की पुष्टि करें' : 'Confirm 4-digit UPI PIN'}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin2}
                  onChange={(e) => {
                    setPinError('');
                    setPin2(e.target.value.replace(/\D/g, ''));
                  }}
                  placeholder="••••"
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-lg tracking-[0.5em] text-slate-900 dark:text-slate-100"
                />
              </div>
              {pinError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {pinError}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleFinish}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium"
            >
              {t.onboarding.finishSetup}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
