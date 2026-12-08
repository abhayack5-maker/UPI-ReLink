import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Language, SecurityLevel } from '../types';
import { getStrings } from '../i18n/strings';

interface SecurityBadgeProps {
  level: SecurityLevel;
  lang: Language;
  size?: 'sm' | 'md';
}

export const SecurityBadge: React.FC<SecurityBadgeProps> = ({
  level,
  lang,
  size = 'md',
}) => {
  const t = getStrings(lang);

  const config: Record<
    SecurityLevel,
    {
      label: string;
      Icon: React.ComponentType<{ className?: string }>;
      classes: string;
    }
  > = {
    safe: {
      label: t.securityLevels.safe,
      Icon: ShieldCheck,
      classes:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80',
    },
    review: {
      label: t.securityLevels.review,
      Icon: AlertTriangle,
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80',
    },
    risk: {
      label: t.securityLevels.risk,
      Icon: ShieldAlert,
      classes:
        'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/80',
    },
  };

  const { label, Icon, classes } = config[level];
  const sizing =
    size === 'sm' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-3 py-1.5 text-[13px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-lg border whitespace-nowrap shrink-0 ${sizing} ${classes}`}
      role="status"
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span>{label}</span>
    </span>
  );
};
