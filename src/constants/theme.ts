export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryText: string;
  error: string;
  errorBackground: string;
  success: string;
  warning: string;
  premium: string;
  enrolled: string;
  skeleton: string;
  chipBackground: string;
  chipActiveBackground: string;
  chipText: string;
  chipActiveText: string;
  star: string;
  free: string;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
}

export interface ThemeTypography {
  title: number;
  subtitle: number;
  body: number;
  caption: number;
  weightBold: '700';
  weightSemiBold: '600';
  weightRegular: '400';
}

export interface Theme {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  typography: ThemeTypography;
  borderRadius: number;
}

const spacing: ThemeSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const typography: ThemeTypography = {
  title: 20,
  subtitle: 16,
  body: 14,
  caption: 12,
  weightBold: '700',
  weightSemiBold: '600',
  weightRegular: '400',
};

export const lightTheme: Theme = {
  colors: {
    background: '#F5F7FA',
    surface: '#FFFFFF',
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    primary: '#2563EB',
    primaryText: '#FFFFFF',
    error: '#DC2626',
    errorBackground: '#FEE2E2',
    success: '#16A34A',
    warning: '#D97706',
    premium: '#7C3AED',
    enrolled: '#059669',
    skeleton: '#E5E7EB',
    chipBackground: '#F3F4F6',
    chipActiveBackground: '#2563EB',
    chipText: '#374151',
    chipActiveText: '#FFFFFF',
    star: '#F59E0B',
    free: '#16A34A',
  },
  spacing,
  typography,
  borderRadius: 12,
};

export const darkTheme: Theme = {
  colors: {
    background: '#0F172A',
    surface: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#334155',
    primary: '#3B82F6',
    primaryText: '#FFFFFF',
    error: '#F87171',
    errorBackground: '#7F1D1D',
    success: '#4ADE80',
    warning: '#FBBF24',
    premium: '#A78BFA',
    enrolled: '#34D399',
    skeleton: '#334155',
    chipBackground: '#334155',
    chipActiveBackground: '#3B82F6',
    chipText: '#CBD5E1',
    chipActiveText: '#FFFFFF',
    star: '#FBBF24',
    free: '#4ADE80',
  },
  spacing,
  typography,
  borderRadius: 12,
};

import { ColorSchemeName } from 'react-native';

export function getTheme(scheme: ColorSchemeName): Theme {
  return scheme === 'dark' ? darkTheme : lightTheme;
}
