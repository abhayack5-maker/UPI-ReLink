
import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Home,
  Languages,
  Moon,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sun,
  User,
} from 'lucide-react';
import {
  BankAccount,
  CollectRequest,
  DeviceSession,
  DiscoverableBank,
  Language,
  NotificationSettings,
  ScreenId,
  SecurityAlert,
  SendMode,
  ThemeMode,
  Transaction,
  UserProfile,
} from './types';
import {
  DEMO_UPI_PIN,
  INITIAL_ACCOUNTS,
  INITIAL_ALERTS,
  INITIAL_COLLECT_REQUESTS,
  INITIAL_CONTACTS,
  INITIAL_DEVICES,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
} from './data/mockData';
import { getStrings } from './i18n/strings';
import { computeSecuritySummary, formatInr, generateUtr } from './utils/formatters';
import { PinSheet } from './components/PinSheet';
import { BottomSheet } from './components/BottomSheet';
import { SecurityBadge } from './components/SecurityBadge';
import { HomeScreen } from './screens/HomeScreen';
import { SecurityCenterScreen } from './screens/SecurityCenterScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ScanPayScreen } from './screens/ScanPayScreen';
import { SendMoneyScreen } from './screens/SendMoneyScreen';
import { RequestCollectScreen } from './screens/RequestCollectScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { BankAccountsScreen } from './screens/BankAccountsScreen';
import { ProfileScreen } from './screens/ProfileScreen';

type PinAction =
  | { kind: 'reveal_balance' }
  | { kind: 'reveal_phone' }
  | { kind: 'reveal_account'; accountId: string }
  | {
      kind: 'payment';
      recipientName: string;
      recipientUpi: string;
      recipientPhone?: string;
      amount: number;
      note: string;
      bankAccountId: string;
      collectRequestId?: string;
    };

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [screen, setScreen] = useState<ScreenId>('home');
  const [sendMode, setSendMode] = useState<SendMode>('contact');
  const [prefillRecipient, setPrefillRecipient] = useState<{
    name: string;
    upi: string;
  } | null>(null);
  const [mobileFramePreview, setMobileFramePreview] = useState(false);

  // Domain State initialized from single mockData.ts file
  const [user] = useState<UserProfile>(INITIAL_USER);
  const [upiPin, setUpiPin] = useState<string>(DEMO_UPI_PIN);
  const [accounts, setAccounts] = useState<BankAccount[]>(INITIAL_ACCOUNTS);
  const [devices, setDevices] = useState<DeviceSession[]>(INITIAL_DEVICES);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(INITIAL_ALERTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [collectRequests, setCollectRequests] = useState<CollectRequest[]>(
    INITIAL_COLLECT_REQUESTS
  );
  const [notifications, setNotifications] = useState<NotificationSettings>({
    transactions: true,
    securityAlerts: true,
    collectRequests: true,
  });

  // Sensitive data reveal gates
  const [balanceRevealed, setBalanceRevealed] = useState(false);
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [revealedAccountIds, setRevealedAccountIds] = useState<string[]>([]);

  // Loading & Error state simulation
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Active modals / sheets
  const [pendingPinAction, setPendingPinAction] = useState<PinAction | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [copiedUtr, setCopiedUtr] = useState(false);
  const [paymentResult, setPaymentResult] = useState<{
    status: 'success' | 'failed';
    recipientName: string;
    recipientUpi: string;
    amount: number;
    utr: string;
    bankName: string;
    reason?: string;
  } | null>(null);

  const t = getStrings(lang);
  const security = computeSecuritySummary(accounts, devices, alerts);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const navigate = (nextScreen: ScreenId, mode?: SendMode) => {
    if (mode) setSendMode(mode);
    if (nextScreen !== 'send') setPrefillRecipient(null);
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerSkeletonDemo = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 1500);
  };

  const handlePinVerified = () => {
    if (!pendingPinAction) return;
    if (pendingPinAction.kind === 'reveal_balance') {
      setBalanceRevealed(true);
    } else if (pendingPinAction.kind === 'reveal_phone') {
      setPhoneRevealed(true);
    } else if (pendingPinAction.kind === 'reveal_account') {
      setRevealedAccountIds((prev) =>
        prev.includes(pendingPinAction.accountId)
          ? prev
          : [...prev, pendingPinAction.accountId]
      );
    } else if (pendingPinAction.kind === 'payment') {
      const bank = accounts.find((a) => a.id === pendingPinAction.bankAccountId);
      const utr = generateUtr();
      const insufficient = !bank || pendingPinAction.amount > bank.balance;

      if (insufficient) {
        const failedTxn: Transaction = {
          id: `txn_${Date.now()}`,
          utr,
          counterpartyName: pendingPinAction.recipientName,
          counterpartyUpi: pendingPinAction.recipientUpi,
          direction: 'sent',
          status: 'failed',
          amount: pendingPinAction.amount,
          timestamp: 'Just now',
          isoDate: '2026-11-30',
          bankAccountId: bank?.id || '',
          bankName: bank ? `${bank.bankName} ••${bank.accountNumberFull.slice(-4)}` : 'Bank',
          note: t.send.insufficientBalance,
          category: 'Transfer',
        };
        setTransactions((prev) => [failedTxn, ...prev]);
        setPaymentResult({
          status: 'failed',
          recipientName: pendingPinAction.recipientName,
          recipientUpi: pendingPinAction.recipientUpi,
          amount: pendingPinAction.amount,
          utr,
          bankName: failedTxn.bankName,
          reason: t.send.insufficientBalance,
        });
      } else {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === bank.id
              ? { ...a, balance: Number((a.balance - pendingPinAction.amount).toFixed(2)) }
              : a
          )
        );
        if (pendingPinAction.collectRequestId) {
          setCollectRequests((prev) =>
            prev.map((c) =>
              c.id === pendingPinAction.collectRequestId
                ? { ...c, status: 'approved' }
                : c
            )
          );
        }
        const successTxn: Transaction = {
          id: `txn_${Date.now()}`,
          utr,
          counterpartyName: pendingPinAction.recipientName,
          counterpartyUpi: pendingPinAction.recipientUpi,
          direction: 'sent',
          status: 'success',
          amount: pendingPinAction.amount,
          timestamp: 'Just now',
          isoDate: '2026-11-30',
          bankAccountId: bank.id,
          bankName: `${bank.bankName} ••${bank.accountNumberFull.slice(-4)}`,
          note: pendingPinAction.note || 'UPI Payment',
          category: 'Transfer',
        };
        setTransactions((prev) => [successTxn, ...prev]);
        setPaymentResult({
          status: 'success',
          recipientName: pendingPinAction.recipientName,
          recipientUpi: pendingPinAction.recipientUpi,
          amount: pendingPinAction.amount,
          utr,
          bankName: successTxn.bankName,
        });
      }
    }
    setPendingPinAction(null);
  };

  // Number Security & Bank Linkage Mutations
  const handleRemoveAccount = (accountId: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    setAlerts((prev) =>
      prev.map((al) =>
        al.relatedAccountId === accountId
          ? {
              ...al,
              resolved: true,
              resolutionNote:
                lang === 'hi' ? 'खाता लिंक से हटाया गया' : 'Account unlinked by you',
            }
          : al
      )
    );
  };

  const handleReportAccount = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, isReported: true } : a))
    );
    setAlerts((prev) =>
      prev.map((al) =>
        al.relatedAccountId === accountId
          ? {
              ...al,
              resolved: true,
              resolutionNote:
                lang === 'hi'
                  ? 'खाता रिपोर्ट किया गया और UPI लिंकेज रोकी गई'
                  : 'Reported and UPI linkage frozen',
            }
          : al
      )
    );
  };

  const handleLogoutDevice = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId ? { ...d, status: 'Removed', lastActive: 'Logged out just now' } : d
      )
    );
    setAlerts((prev) =>
      prev.map((al) =>
        al.relatedDeviceId === deviceId
          ? {
              ...al,
              resolved: true,
              resolutionNote:
                lang === 'hi' ? 'डिवाइस से लॉग आउट किया गया' : 'Device session revoked',
            }
          : al
      )
    );
  };

  const handleReportDevice = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? {
              ...d,
              status: 'Removed',
              isSuspicious: true,
              lastActive: 'Blocked just now',
            }
          : d
      )
    );
    setAlerts((prev) =>
      prev.map((al) =>
        al.relatedDeviceId === deviceId
          ? {
              ...al,
              resolved: true,
              resolutionNote:
                lang === 'hi'
                  ? 'संदिग्ध डिवाइस रिपोर्ट व ब्लॉक किया गया'
                  : 'Suspicious device reported and blocked',
            }
          : al
      )
    );
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    const target = alerts.find((a) => a.id === alertId);
    setAlerts((prev) =>
      prev.map((al) =>
        al.id === alertId
          ? {
              ...al,
              resolved: true,
              resolutionNote:
                lang === 'hi' ? 'आपके द्वारा सत्यापित' : 'Confirmed by you',
            }
          : al
      )
    );
    if (target?.relatedAccountId) {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === target.relatedAccountId ? { ...a, isRecognized: true } : a
        )
      );
    }
  };

  const handleSetPrimaryAccount = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((a) => ({ ...a, isPrimary: a.id === accountId }))
    );
  };

  const handleAddBankAccount = (bank: DiscoverableBank) => {
    const created: BankAccount = {
      id: `acc_${bank.bankCode.toLowerCase()}_${Date.now()}`,
      bankCode: bank.bankCode,
      bankName: bank.bankName,
      accountNumberFull: bank.discoveredAccountFull,
      ifsc: bank.ifsc,
      branch: bank.branch,
      upiIds: [bank.suggestedUpi],
      linkedDate: 'Today',
      isPrimary: accounts.length === 0,
      isRecognized: true,
      balance: bank.balance,
    };
    setAccounts((prev) => [...prev, created]);
  };

  const navItems: {
    id: ScreenId;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'security', label: t.nav.security, Icon: ShieldCheck },
    { id: 'history', label: t.nav.history, Icon: Clock },
    { id: 'banks', label: t.nav.banks, Icon: Building2 },
    { id: 'profile', label: t.nav.profile, Icon: User },
  ];

  const renderMainScreen = () => {
    switch (screen) {
      case 'onboarding':
        return (
          <OnboardingScreen
            lang={lang}
            initialPhone={user.phone}
            onComplete={(newPin) => {
              setUpiPin(newPin);
              navigate('home');
            }}
            onExit={() => navigate('home')}
          />
        );
      case 'security':
        return (
          <SecurityCenterScreen
            lang={lang}
            user={user}
            accounts={accounts}
            devices={devices}
            alerts={alerts}
            phoneRevealed={phoneRevealed}
            revealedAccountIds={revealedAccountIds}
            onRequestPhoneReveal={() =>
              setPendingPinAction({ kind: 'reveal_phone' })
            }
            onHidePhone={() => setPhoneRevealed(false)}
            onRequestAccountReveal={(accountId) =>
              setPendingPinAction({ kind: 'reveal_account', accountId })
            }
            onHideAccountReveal={(accountId) =>
              setRevealedAccountIds((prev) => prev.filter((id) => id !== accountId))
            }
            onRemoveAccount={handleRemoveAccount}
            onReportAccount={handleReportAccount}
            onLogoutDevice={handleLogoutDevice}
            onReportDevice={handleReportDevice}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            isLoading={isLoading}
            hasError={hasError}
            onRetryLoad={() => {
              setHasError(false);
              triggerSkeletonDemo();
            }}
          />
        );
      case 'scan':
        return (
          <ScanPayScreen
            lang={lang}
            accounts={accounts}
            onBack={() => navigate('home')}
            onInitiatePinPayment={(payload) =>
              setPendingPinAction({ kind: 'payment', ...payload })
            }
          />
        );
      case 'send':
        return (
          <SendMoneyScreen
            lang={lang}
            initialMode={sendMode}
            contacts={INITIAL_CONTACTS}
            accounts={accounts}
            prefillRecipient={prefillRecipient}
            onBack={() => navigate('home')}
            onInitiatePinPayment={(payload) =>
              setPendingPinAction({ kind: 'payment', ...payload })
            }
          />
        );
      case 'collect':
        return (
          <RequestCollectScreen
            lang={lang}
            collectRequests={collectRequests}
            accounts={accounts}
            onBack={() => navigate('home')}
            onApproveCollect={(req, bankAccountId) =>
              setPendingPinAction({
                kind: 'payment',
                recipientName: req.requesterName,
                recipientUpi: req.requesterUpi,
                amount: req.amount,
                note: req.note,
                bankAccountId,
                collectRequestId: req.id,
              })
            }
            onDeclineCollect={(id) =>
              setCollectRequests((prev) =>
                prev.map((c) => (c.id === id ? { ...c, status: 'declined' } : c))
              )
            }
            onCreateRequest={(upiId, amount, note) =>
              setCollectRequests((prev) => [
                {
                  id: `col_${Date.now()}`,
                  requesterName: upiId.split('@')[0],
                  requesterUpi: upiId,
                  amount,
                  note,
                  expiresIn: '15:00 left',
                  direction: 'outgoing',
                  status: 'pending',
                },
                ...prev,
              ])
            }
          />
        );
      case 'history':
        return (
          <HistoryScreen
            lang={lang}
            transactions={transactions}
            onSelectTransaction={setSelectedTxn}
            isLoading={isLoading}
            hasError={hasError}
            onRetryLoad={() => {
              setHasError(false);
              triggerSkeletonDemo();
            }}
          />
        );
      case 'banks':
        return (
          <BankAccountsScreen
            lang={lang}
            accounts={accounts}
            revealedAccountIds={revealedAccountIds}
            onRequestAccountReveal={(accountId) =>
              setPendingPinAction({ kind: 'reveal_account', accountId })
            }
            onHideAccountReveal={(accountId) =>
              setRevealedAccountIds((prev) => prev.filter((id) => id !== accountId))
            }
            onSetPrimary={handleSetPrimaryAccount}
            onRemoveAccount={handleRemoveAccount}
            onAddBankAccount={handleAddBankAccount}
            isLoading={isLoading}
            hasError={hasError}
            onRetryLoad={() => {
              setHasError(false);
              triggerSkeletonDemo();
            }}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            lang={lang}
            theme={theme}
            user={user}
            accounts={accounts}
            devices={devices}
            alerts={alerts}
            phoneRevealed={phoneRevealed}
            notifications={notifications}
            simulateError={hasError}
            onToggleLanguage={setLang}
            onToggleTheme={setTheme}
            onUpdateNotifications={setNotifications}
            onRequestPhoneReveal={() =>
              setPendingPinAction({ kind: 'reveal_phone' })
            }
            onHidePhone={() => setPhoneRevealed(false)}
            onNavigate={(s) => navigate(s)}
            onTriggerSkeleton={triggerSkeletonDemo}
            onToggleSimulateError={() => setHasError((e) => !e)}
          />
        );
      case 'home':
      default:
        return (
          <HomeScreen
            lang={lang}
            user={user}
            accounts={accounts}
            devices={devices}
            alerts={alerts}
            transactions={transactions}
            collectRequests={collectRequests}
            balanceRevealed={balanceRevealed}
            onRequestBalanceReveal={() =>
              setPendingPinAction({ kind: 'reveal_balance' })
            }
            onHideBalance={() => setBalanceRevealed(false)}
            onNavigate={navigate}
            onSelectTransaction={setSelectedTxn}
            isLoading={isLoading}
            hasError={hasError}
            onRetryLoad={() => {
              setHasError(false);
              triggerSkeletonDemo();
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0B0F17] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
      {/* Compact Sticky Top App Bar (52px) */}
      <header className="sticky top-0 z-30 h-[52px] bg-white/90 dark:bg-[#131A26]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 text-left min-h-[44px] whitespace-nowrap shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-[#0F4C81] dark:bg-blue-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-base font-bold font-display tracking-tight text-slate-900 dark:text-slate-100">
              {t.appName}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileFramePreview((v) => !v)}
              className="hidden lg:inline-flex min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 items-center gap-1.5 whitespace-nowrap"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{mobileFramePreview ? 'Desktop view' : '390px view'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
              aria-label="Toggle language"
              className="min-h-[44px] px-2.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Languages className="w-4 h-4" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle dark mode"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <div
        className={
          mobileFramePreview
            ? 'max-w-[390px] mx-auto px-4 pt-4 pb-24 border-x border-slate-200 dark:border-slate-800 min-h-[calc(100vh-52px)] bg-[#F7F8FA] dark:bg-[#0B0F17]'
            : 'max-w-6xl mx-auto px-4 pt-4 pb-24 lg:pb-10 lg:py-6 lg:grid lg:grid-cols-12 lg:gap-6'
        }
      >
        {/* Desktop Left Navigation Rail */}
        {!mobileFramePreview && (
          <aside className="hidden lg:block lg:col-span-3 space-y-2">
            <nav
              aria-label="Primary navigation"
              className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-2 space-y-1 sticky top-[72px]"
            >
              {navItems.map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full min-h-[48px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#0F4C81] dark:bg-blue-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <item.Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigate('scan')}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium flex items-center gap-3 hover:opacity-90 transition-opacity"
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.home.scanPay}</span>
                </button>
              </div>
            </nav>
          </aside>
        )}

        {/* Primary Mobile-First Content Column */}
        <main
          className={
            mobileFramePreview ? 'w-full' : 'lg:col-span-5 max-w-[460px] mx-auto w-full lg:max-w-none'
          }
        >
          {renderMainScreen()}
        </main>

        {/* Desktop Right Context Rail: Persistent Number Security Summary */}
        {!mobileFramePreview && (
          <aside className="hidden lg:block lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-5 sticky top-[72px] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold font-display text-slate-900 dark:text-slate-100">
                  {t.home.securityCardTitle}
                </h2>
                <SecurityBadge level={security.level} lang={lang} size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <p className="text-lg font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
                    {accounts.length}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'बैंक' : 'Banks'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <p className="text-lg font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
                    {security.otherActiveDevicesCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'अन्य डिवाइस' : 'Other devices'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <p className="text-lg font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
                    {security.score}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'स्कोर' : 'Score'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {security.unrecognizedAccountsCount > 0
                  ? lang === 'hi'
                    ? 'एक अनजान बैंक खाता आपके मोबाइल नंबर से जुड़ा है। कृपया लिंकेज केंद्र में जांचें।'
                    : 'An unrecognized bank account is linked to your mobile number. Review it in the Linkage Center.'
                  : security.otherActiveDevicesCount > 0
                    ? lang === 'hi'
                      ? 'आपका नंबर एक अन्य डिवाइस पर सक्रिय है। सुरक्षित रहने के लिए पुरानी सत्र जांचें।'
                      : 'Your number is currently active on another device. Review active sessions to stay protected.'
                    : lang === 'hi'
                      ? 'सभी लिंक्ड खाते और सक्रिय डिवाइस सत्यापित हैं।'
                      : 'All linked bank accounts and active device sessions are verified.'}
              </p>

              <button
                type="button"
                onClick={() => navigate('security')}
                className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-xs font-medium hover:opacity-95 transition-opacity"
              >
                {t.home.securityCardCta}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Fixed Bottom Tab Bar for Mobile (< lg or 390px preview) */}
      {screen !== 'onboarding' && (
        <nav
          aria-label="Bottom navigation"
          className={`fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#131A26]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 ${
            mobileFramePreview ? 'max-w-[390px] mx-auto' : 'lg:hidden'
          }`}
        >
          <div className="grid grid-cols-5 h-full max-w-md mx-auto">
            {navItems.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                    active
                      ? 'text-[#0F4C81] dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <item.Icon className="w-5 h-5 shrink-0" />
                  <span className="text-[10px] font-medium tracking-tight truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Global Secure UPI PIN Bottom Sheet */}
      <PinSheet
        open={Boolean(pendingPinAction)}
        onClose={() => setPendingPinAction(null)}
        onVerified={handlePinVerified}
        expectedPin={upiPin}
        mode={pendingPinAction?.kind === 'payment' ? 'payment' : 'reveal'}
        contextTitle={
          pendingPinAction?.kind === 'payment'
            ? `${lang === 'hi' ? 'भुगतान:' : 'Pay'} ${formatInr(pendingPinAction.amount, false)}`
            : undefined
        }
        contextSubtitle={
          pendingPinAction?.kind === 'payment'
            ? `${pendingPinAction.recipientName} (${pendingPinAction.recipientUpi}) · ${t.pin.demoHint}`
            : t.pin.demoHint
        }
        lang={lang}
      />

      {/* Payment Success / Failure Receipt Sheet */}
      <BottomSheet
        open={Boolean(paymentResult)}
        onClose={() => {
          setPaymentResult(null);
          navigate('home');
        }}
        title={
          paymentResult?.status === 'success'
            ? t.send.successTitle
            : t.send.failedTitle
        }
      >
        {paymentResult && (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-2xl border flex flex-col items-center text-center ${
                paymentResult.status === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/70'
              }`}
            >
              {paymentResult.status === 'success' ? (
                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mb-2" />
              ) : (
                <AlertCircle className="w-10 h-10 text-rose-600 dark:text-rose-400 mb-2" />
              )}
              <p className="text-2xl font-bold font-display tabular-nums text-slate-900 dark:text-slate-100">
                {formatInr(paymentResult.amount)}
              </p>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-1">
                {paymentResult.recipientName}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {paymentResult.recipientUpi}
              </p>
              {paymentResult.reason && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300 mt-2">
                  {paymentResult.reason}
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  {t.history.utrLabel}
                </span>
                <span className="font-mono font-medium tabular-nums">
                  {paymentResult.utr}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  {t.send.payFrom}
                </span>
                <span className="font-medium">{paymentResult.bankName}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const wasFailed = paymentResult.status === 'failed';
                setPaymentResult(null);
                if (!wasFailed) navigate('home');
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium"
            >
              {paymentResult.status === 'success' ? t.send.done : t.send.retry}
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Transaction Detail Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedTxn)}
        onClose={() => {
          setSelectedTxn(null);
          setCopiedUtr(false);
        }}
        title={selectedTxn?.counterpartyName}
        subtitle={selectedTxn?.counterpartyUpi}
      >
        {selectedTxn && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedTxn.timestamp}
                </p>
                <p className="text-2xl font-bold font-display tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedTxn.direction === 'received' ? '+' : ''}
                  {formatInr(selectedTxn.amount)}
                </p>
              </div>
              <span
                className={`text-xs font-semibold ${
                  selectedTxn.status === 'failed'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {selectedTxn.status === 'failed'
                  ? lang === 'hi'
                    ? 'विफल'
                    : 'Failed'
                  : lang === 'hi'
                    ? 'सफल'
                    : 'Completed'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  {t.history.utrLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(selectedTxn.utr).catch(() => {});
                    }
                    setCopiedUtr(true);
                    setTimeout(() => setCopiedUtr(false), 1500);
                  }}
                  className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-900 dark:text-slate-100"
                >
                  <span className="tabular-nums">{selectedTxn.utr}</span>
                  {copiedUtr ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'बैंक खाता' : 'Bank account'}
                </span>
                <span className="font-medium">{selectedTxn.bankName}</span>
              </div>

              {selectedTxn.note && (
                <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    {lang === 'hi' ? 'नोट' : 'Note'}
                  </span>
                  <span className="text-right text-slate-700 dark:text-slate-200">
                    {selectedTxn.note}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const target = {
                  name: selectedTxn.counterpartyName,
                  upi: selectedTxn.counterpartyUpi,
                };
                setSelectedTxn(null);
                setPrefillRecipient(target);
                setSendMode('upi');
                setScreen('send');
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#0F4C81] dark:bg-blue-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <span>{t.history.repeatPay}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
