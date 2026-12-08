/**
 * Design Tokens for KavachPay
 * 60-30-10 Color Discipline:
 * - 60% Neutral Canvas (#F7F8FA light / #0B0F17 dark)
 * - 30% Structural Surfaces (#FFFFFF light / #131A26 dark)
 * - 10% High-Intent Trust Accent (#0F4C81 light / #3B82F6 dark)
 */
export const designTokens = {
  colors: {
    light: {
      canvas: '#F7F8FA',
      surface: '#FFFFFF',
      surfaceMuted: '#F1F5F9',
      border: '#E2E8F0',
      textPrimary: '#0F172A',
      textSecondary: '#475569',
      textMuted: '#64748B',
      accent: '#0F4C81',
      accentHover: '#0B3A63',
      accentSoft: '#EFF6FF',
    },
    dark: {
      canvas: '#0B0F17',
      surface: '#131A26',
      surfaceMuted: '#1B2434',
      border: '#1E293B',
      textPrimary: '#F1F5F9',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      accent: '#3B82F6',
      accentHover: '#2563EB',
      accentSoft: '#172554',
    },
    semantic: {
      safe: {
        text: 'text-emerald-700 dark:text-emerald-300',
        bg: 'bg-emerald-50 dark:bg-emerald-950/60',
        border: 'border-emerald-200 dark:border-emerald-800/70',
        icon: 'text-emerald-600 dark:text-emerald-400',
      },
      review: {
        text: 'text-amber-800 dark:text-amber-300',
        bg: 'bg-amber-50 dark:bg-amber-950/60',
        border: 'border-amber-200 dark:border-amber-800/70',
        icon: 'text-amber-600 dark:text-amber-400',
      },
      risk: {
        text: 'text-rose-800 dark:text-rose-300',
        bg: 'bg-rose-50 dark:bg-rose-950/60',
        border: 'border-rose-200 dark:border-rose-800/70',
        icon: 'text-rose-600 dark:text-rose-400',
      },
    },
  },
  typography: {
    displayFont: "'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, sans-serif",
    bodyFont: "'DM Sans', 'Noto Sans Devanagari', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', ui-monospace, monospace",
    scale: {
      heroBalance: '2rem', // 32px
      screenTitle: '1.25rem', // 20px
      sectionHeading: '1rem', // 16px
      body: '0.9375rem', // 15px
      metadata: '0.75rem', // 12px
    },
  },
  spacing: {
    containerPadding: '16px',
    sectionGap: '20px',
    cardPadding: '16px',
    minTapTarget: '48px',
  },
  radius: {
    card: '16px', // rounded-2xl
    sheet: '24px', // rounded-t-3xl
    button: '12px', // rounded-xl
    control: '10px',
  },
} as const;
