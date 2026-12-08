import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  MapPin,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { DeviceSession, Language } from '../types';
import { getStrings } from '../i18n/strings';

interface DeviceCardProps {
  device: DeviceSession;
  lang: Language;
  onLogoutDevice: (device: DeviceSession) => void;
  onReportDevice: (device: DeviceSession) => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({
  device,
  lang,
  onLogoutDevice,
  onReportDevice,
}) => {
  const t = getStrings(lang);
  const isOtherActive = !device.isCurrentDevice && device.status === 'Active';

  const containerStyle = device.isSuspicious
    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800/80'
    : isOtherActive
      ? 'bg-amber-50/60 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800/70'
      : 'bg-white dark:bg-[#131A26] border-slate-200 dark:border-slate-800';

  const statusColor =
    device.status === 'Active'
      ? device.isCurrentDevice
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-amber-700 dark:text-amber-300'
      : 'text-slate-500 dark:text-slate-400';

  return (
    <div className={`rounded-2xl border p-4 transition-colors ${containerStyle}`}>
      <div className="flex items-start gap-3.5">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            device.isCurrentDevice
              ? 'bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-blue-500/15 dark:text-blue-400'
              : isOtherActive
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Smartphone className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
              {device.model}
            </h3>
            {device.isCurrentDevice ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.security.thisDeviceTag}
              </span>
            ) : (
              <span className={`text-xs font-medium whitespace-nowrap shrink-0 ${statusColor}`}>
                {device.status}
              </span>
            )}
          </div>

          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
            <span>{device.os}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {device.city}
            </span>
          </div>

          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums space-y-0.5">
            <p>
              {lang === 'hi' ? 'प्रथम पंजीकरण:' : 'First registered:'} {device.firstRegistered}
            </p>
            <p>
              {lang === 'hi' ? 'अंतिम सक्रियता:' : 'Last active:'} {device.lastActive}
            </p>
          </div>
        </div>
      </div>

      {!device.isCurrentDevice && device.status !== 'Removed' && (
        <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
          {device.status === 'Active' && (
            <button
              type="button"
              onClick={() => onLogoutDevice(device)}
              className="min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.security.actions.logoutDevice}</span>
            </button>
          )}
          {!device.isSuspicious ? (
            <button
              type="button"
              onClick={() => onReportDevice(device)}
              className="min-h-[48px] px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-800 dark:text-rose-200 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors whitespace-nowrap"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{t.security.actions.reportDevice}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 py-2">
              <AlertTriangle className="w-4 h-4" />
              {lang === 'hi'
                ? 'संदिग्ध के रूप में रिपोर्ट किया गया'
                : 'Reported as suspicious'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
