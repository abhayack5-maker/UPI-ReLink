import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  Maximize2,
  Moon,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  BankAccount,
  DeviceSession,
  Language,
  NotificationSettings,
  ScreenId,
  SecurityAlert,
  ThemeMode,
  UserProfile,
} from '../types';
import { getStrings } from '../i18n/strings';
import {
  computeSecuritySummary,
  maskAccountNumber,
  maskPhoneNumber,
} from '../utils/formatters';
import { SecurityBadge } from '../components/SecurityBadge';
import { BankEmblem } from '../components/BankEmblem';
import { BottomSheet } from '../components/BottomSheet';

interface ProfileScreenProps {
  lang: Language;
  theme: ThemeMode;
  user: UserProfile;
  accounts: BankAccount[];
  devices: DeviceSession[];
  alerts: SecurityAlert[];
  phoneRevealed: boolean;
  notifications: NotificationSettings;
  simulateError: boolean;
  onToggleLanguage: (lang: Language) => void;
  onToggleTheme: (theme: ThemeMode) => void;
  onUpdateNotifications: (next: NotificationSettings) => void;
  onRequestPhoneReveal: () => void;
  onHidePhone: () => void;
  onNavigate: (screen: ScreenId) => void;
  onTriggerSkeleton: () => void;
  onToggleSimulateError: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  lang,
  theme,
  user,
  accounts,
  devices,
  alerts,
  phoneRevealed,
  notifications,
  simulateError,
  onToggleLanguage,
  onToggleTheme,
  onUpdateNotifications,
  onRequestPhoneReveal,
  onHidePhone,
  onNavigate,
  onTriggerSkeleton,
  onToggleSimulateError,
}) => {
  const t = getStrings(lang);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const qrCanvasWrapperRef = useRef<HTMLDivElement | null>(null);

  const security = computeSecuritySummary(accounts, devices, alerts);
  const primaryAccount =
    accounts.find((a) => a.isPrimary && !a.isReported) ||
    accounts.find((a) => !a.isReported) ||
    accounts[0];
  const primaryUpiId = primaryAccount?.upiIds[0] || user.upiId;
  const upiPayload = `upi://pay?pa=${encodeURIComponent(primaryUpiId)}&pn=${encodeURIComponent(user.name)}&cu=INR`;

  const buildBrandedQrBlob = async (): Promise<Blob | null> => {
    const sourceCanvas = qrCanvasWrapperRef.current?.querySelector('canvas');
    if (!sourceCanvas) return null;

    const exportCanvas = document.createElement('canvas');
    const width = 640;
    const height = 780;
    exportCanvas.width = width;
    exportCanvas.height = height;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return null;

    // Clean card background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Top trust accent bar
    ctx.fillStyle = '#0F4C81';
    ctx.fillRect(0, 0, width, 16);

    // Header text
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(user.name, width / 2, 82);

    ctx.fillStyle = '#475569';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    const bankLabel = primaryAccount
      ? `${primaryAccount.bankName} ${maskAccountNumber(primaryAccount.accountNumberFull)}`
      : 'KavachPay UPI';
    ctx.fillText(bankLabel, width / 2, 118);

    // QR frame
    const qrSize = 400;
    const qrX = (width - qrSize) / 2;
    const qrY = 158;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);

    ctx.drawImage(sourceCanvas, qrX, qrY, qrSize, qrSize);

    // UPI ID
    ctx.fillStyle = '#0F4C81';
    ctx.font = '600 22px monospace';
    ctx.fillText(primaryUpiId, width / 2, 646);

    // Caption
    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('Scan with any UPI app to pay · KavachPay', width / 2, 700);

    return new Promise((resolve) => {
      exportCanvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(primaryUpiId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadQr = async () => {
    const blob = await buildBrandedQrBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kavachpay-qr-${primaryUpiId.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleShareQr = async () => {
    const shareText = `Pay ${user.name} via UPI: ${primaryUpiId}`;
    try {
      const blob = await buildBrandedQrBlob();
      if (blob && typeof File !== 'undefined' && navigator.share) {
        const file = new File([blob], 'kavachpay-upi-qr.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${user.name} — UPI QR`,
            text: shareText,
            files: [file],
          });
          setShareStatus('shared');
          setTimeout(() => setShareStatus('idle'), 2000);
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({
          title: `${user.name} — UPI QR`,
          text: shareText,
          url: upiPayload,
        });
        setShareStatus('shared');
        setTimeout(() => setShareStatus('idle'), 2000);
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(upiPayload).catch(() => {});
    }
    setShareStatus('copied');
    setTimeout(() => setShareStatus('idle'), 2000);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
        {t.profile.title}
      </h1>

      {/* User Identity + My QR Code Card */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-slate-100">
              {user.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                {phoneRevealed ? user.phone : maskPhoneNumber(user.phone)}
              </span>
              <button
                type="button"
                onClick={phoneRevealed ? onHidePhone : onRequestPhoneReveal}
                aria-label={phoneRevealed ? 'Hide phone number' : 'Reveal phone number'}
                className="min-h-[36px] px-1.5 text-xs font-medium text-[#0F4C81] dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
              >
                {phoneRevealed ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#0F4C81] dark:bg-blue-600 text-white font-display font-bold flex items-center justify-center shrink-0">
            {user.name
              .split(' ')
              .slice(0, 2)
              .map((n) => n[0])
              .join('')}
          </div>
        </div>

        {/* My QR Code Module (qrcode.react) */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center">
          <div className="w-full flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              {primaryAccount && <BankEmblem bankCode={primaryAccount.bankCode} size="sm" />}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.profile.myQrTitle}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {primaryAccount
                    ? `${primaryAccount.bankName} ${maskAccountNumber(primaryAccount.accountNumberFull)}`
                    : t.profile.scanAnyUpi}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              aria-label={t.profile.expandQr}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            aria-label={`Enlarge UPI QR code for ${primaryUpiId}`}
            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-[#0F4C81]/40 transition-colors"
          >
            <div ref={qrCanvasWrapperRef}>
              <QRCodeCanvas
                value={upiPayload}
                size={172}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#0F172A"
                marginSize={1}
              />
            </div>
          </button>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 text-center">
            {t.profile.scanAnyUpi}
          </p>

          {/* Primary UPI ID + Copy */}
          <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-medium text-slate-800 dark:text-slate-200">
              {primaryUpiId}
            </span>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.profile.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.profile.copyUpi}</span>
                </>
              )}
            </button>
          </div>

          {/* Download & Share Actions */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={handleDownloadQr}
              className="min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.profile.qrSaved}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
                  <span>{t.profile.downloadQr}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareQr}
              className="min-h-[48px] px-3 py-2 rounded-xl bg-[#0F4C81] dark:bg-blue-600 hover:opacity-95 text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 transition-opacity whitespace-nowrap"
            >
              {shareStatus !== 'idle' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>
                    {shareStatus === 'shared' ? t.profile.qrShared : t.profile.qrLinkCopied}
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>{t.profile.shareQr}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Number Security & Linkage Center Entry Card */}
      <button
        type="button"
        onClick={() => onNavigate('security')}
        className="w-full min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 hover:border-[#0F4C81]/50 flex items-center justify-between gap-3 text-left transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-blue-500/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {t.home.securityCardTitle}
            </p>
            <div className="mt-1">
              <SecurityBadge level={security.level} lang={lang} size="sm" />
            </div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {/* Language & Theme Settings */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.profile.language}
            </span>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage('hi')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium transition-colors ${
                lang === 'hi'
                  ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-slate-500" />
            ) : (
              <Sun className="w-5 h-5 text-slate-500" />
            )}
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.profile.appearance}
            </span>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.profile.lightMode}
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-white dark:bg-[#131A26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.profile.darkMode}
            </button>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Bell className="w-4 h-4 text-slate-500" />
          <span>{t.profile.notifications}</span>
        </div>

        {(
          [
            { key: 'transactions', label: t.profile.notifTxn },
            { key: 'securityAlerts', label: t.profile.notifSecurity },
            { key: 'collectRequests', label: t.profile.notifCollect },
          ] as const
        ).map((item) => {
          const active = notifications[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 min-h-[48px]"
            >
              <span className="text-sm text-slate-700 dark:text-slate-300">
                {item.label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() =>
                  onUpdateNotifications({
                    ...notifications,
                    [item.key]: !active,
                  })
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                  active
                    ? 'bg-[#0F4C81] dark:bg-blue-600 justify-end'
                    : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </button>
            </div>
          );
        })}
      </section>

      {/* Demo & State Testing Controls */}
      <section className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.profile.demoTools}</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('onboarding')}
          className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 text-left transition-colors"
        >
          {t.profile.previewOnboarding}
        </button>

        <button
          type="button"
          onClick={onTriggerSkeleton}
          className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 text-left transition-colors"
        >
          {t.profile.simulateLoading}
        </button>

        <button
          type="button"
          onClick={onToggleSimulateError}
          className={`w-full min-h-[48px] px-3.5 rounded-xl border text-xs font-medium text-left transition-colors ${
            simulateError
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-800 dark:text-slate-200'
          }`}
        >
          {t.profile.simulateError} {simulateError ? '(Active)' : ''}
        </button>
      </section>

      {/* Enlarged High-Contrast QR Sheet */}
      <BottomSheet
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title={user.name}
        subtitle={primaryUpiId}
      >
        <div className="flex flex-col items-center space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <QRCodeCanvas
              value={upiPayload}
              size={228}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#0F172A"
              marginSize={1}
            />
          </div>

          <div className="text-center space-y-1">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {primaryAccount
                ? `${primaryAccount.bankName} ${maskAccountNumber(primaryAccount.accountNumberFull)}`
                : 'KavachPay UPI'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.profile.scanAnyUpi}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={handleDownloadQr}
              className="min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{t.profile.qrSaved}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{t.profile.downloadQr}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareQr}
              className="min-h-[48px] px-3 py-2 rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
            >
              {shareStatus !== 'idle' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>
                    {shareStatus === 'shared' ? t.profile.qrShared : t.profile.qrLinkCopied}
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>{t.profile.shareQr}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
