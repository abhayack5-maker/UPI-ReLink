import React from 'react';
import { BankAccount } from '../types';

interface BankEmblemProps {
  bankCode: BankAccount['bankCode'];
  size?: 'sm' | 'md' | 'lg';
}

const BANK_STYLE: Record<
  BankAccount['bankCode'],
  { bg: string; fg: string; abbr: string }
> = {
  HDFC: {
    bg: 'bg-[#004C8F]/10 dark:bg-[#3B82F6]/15 border-[#004C8F]/20 dark:border-[#3B82F6]/30',
    fg: 'text-[#004C8F] dark:text-[#60A5FA]',
    abbr: 'HD',
  },
  SBI: {
    bg: 'bg-[#1A4E8A]/10 dark:bg-[#38BDF8]/15 border-[#1A4E8A]/20 dark:border-[#38BDF8]/30',
    fg: 'text-[#1A4E8A] dark:text-[#38BDF8]',
    abbr: 'SB',
  },
  ICICI: {
    bg: 'bg-[#B02A30]/10 dark:bg-[#FB923C]/15 border-[#B02A30]/20 dark:border-[#FB923C]/30',
    fg: 'text-[#B02A30] dark:text-[#FB923C]',
    abbr: 'IC',
  },
  AXIS: {
    bg: 'bg-[#861F41]/10 dark:bg-[#F472B6]/15 border-[#861F41]/20 dark:border-[#F472B6]/30',
    fg: 'text-[#861F41] dark:text-[#F472B6]',
    abbr: 'AX',
  },
  KOTAK: {
    bg: 'bg-[#ED1C24]/10 dark:bg-[#F87171]/15 border-[#ED1C24]/20 dark:border-[#F87171]/30',
    fg: 'text-[#C8102E] dark:text-[#F87171]',
    abbr: 'KM',
  },
  YES: {
    bg: 'bg-[#0F4C81]/10 dark:bg-[#60A5FA]/15 border-[#0F4C81]/20 dark:border-[#60A5FA]/30',
    fg: 'text-[#0F4C81] dark:text-[#93C5FD]',
    abbr: 'YB',
  },
};

export const BankEmblem: React.FC<BankEmblemProps> = ({ bankCode, size = 'md' }) => {
  const style = BANK_STYLE[bankCode] || BANK_STYLE.HDFC;
  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 text-sm rounded-xl'
        : 'w-11 h-11 text-xs rounded-xl';

  return (
    <div
      className={`${dims} ${style.bg} ${style.fg} border font-display font-bold flex items-center justify-center shrink-0 select-none tracking-tight`}
      aria-hidden="true"
    >
      {style.abbr}
    </div>
  );
};
