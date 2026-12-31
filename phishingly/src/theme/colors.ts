export interface AppTheme {
  mode: 'dark' | 'light';
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  tabBar: string;
}

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1E293B',
  border: '#293548',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#38BDF8',
  primarySoft: 'rgba(56, 189, 248, 0.14)',
  danger: '#F43F5E',
  dangerSoft: 'rgba(244, 63, 94, 0.14)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.14)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.15)',
  tabBar: '#0F172A',
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFC',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  primary: '#0284C7',
  primarySoft: 'rgba(2, 132, 199, 0.12)',
  danger: '#E11D48',
  dangerSoft: 'rgba(225, 29, 72, 0.10)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  tabBar: '#FFFFFF',
};
