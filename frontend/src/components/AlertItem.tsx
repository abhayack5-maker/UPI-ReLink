import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Landmark,
  ShieldAlert,
  Smartphone,
  Cpu,
} from 'lucide-react';
import { Language, SecurityAlert } from '../types';
import { getStrings } from '../i18n/strings';

interface AlertItemProps {
  alert: SecurityAlert;
  lang: Language;
  onAcknowledge: (alert: SecurityAlert) => void;
  onSecureAction: (alert: SecurityAlert) => void;
}

export const AlertItem: React.FC<AlertItemProps> = ({
  alert,
  lang,
  onAcknowledge,
  onSecureAction,
}) => {
  const t = getStrings(lang);

  const Icon =
    alert.type === 'new_bank'
      ? Landmark
      : alert.type === 'new_device'
        ? Smartphone
        : alert.type === 'sim_change'
          ? Cpu
          : KeyRound;

  const title = lang === 'hi' ? alert.titleHi : alert.titleEn;
  const description = lang === 'hi' ? alert.descriptionHi : alert.descriptionEn;

  const iconTint = alert.resolved
    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
    : alert.severity === 'risk'
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
      : alert.severity === 'review'
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400';

  const cardSurface = alert.resolved
    ? 'bg-white dark:bg-[#131A26] border-slate-200 dark:border-slate-800'
    : alert.severity === 'risk'
      ? 'bg-rose-50/50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/80'
      : alert.severity === 'review'
        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/70'
        : 'bg-white dark:bg-[#131A26] border-slate-200 dark:border-slate-800';

  return (
    <div className={`rounded-2xl border p-4 transition-colors ${cardSurface}`}>
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconTint}`}
        >
          <Icon className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {title}
            </h4>
            {alert.resolved ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.security.resolvedTag}
              </span>
            ) : alert.severity === 'risk' ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0">
                <ShieldAlert className="w-3.5 h-3.5" />
                {t.securityLevels.risk}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t.securityLevels.review}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {alert.timestamp}
          </p>

          <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            {description}
          </p>

          {alert.resolutionNote && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
              {alert.resolutionNote}
            </p>
          )}
        </div>
      </div>

      {!alert.resolved && (
        <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onAcknowledge(alert)}
            className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            {t.security.actions.thisWasMe}
          </button>
          <button
            type="button"
            onClick={() => onSecureAction(alert)}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-[#0F4C81] dark:bg-blue-600 hover:opacity-95 text-xs font-medium text-white transition-opacity whitespace-nowrap"
          >
            {t.security.actions.secureAccount}
          </button>
        </div>
      )}
    </div>
  );
};
