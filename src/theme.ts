import type { ThemeConfig } from './types';

export const defaultTheme: ThemeConfig = {
  primaryColor: '#1677ff',
  successColor: '#52c41a',
  warningColor: '#faad14',
  dangerColor: '#ff4d4f',
  textPrimary: '#1f2937',
  textSecondary: '#6b7280',
  textTertiary: '#9ca3af',
  bgPrimary: '#ffffff',
  bgSecondary: '#f9fafb',
  borderColor: '#e5e7eb',
  borderRadius: '8px'
};

export function mergeTheme(custom?: Partial<ThemeConfig>): ThemeConfig {
  return {
    ...defaultTheme,
    ...(custom || {})
  };
}

export function applyTheme(el: HTMLElement, theme: ThemeConfig): void {
  const style = el.style;
  style.setProperty('--rp-primary', theme.primaryColor);
  style.setProperty('--rp-success', theme.successColor);
  style.setProperty('--rp-warning', theme.warningColor);
  style.setProperty('--rp-danger', theme.dangerColor);
  style.setProperty('--rp-text-primary', theme.textPrimary);
  style.setProperty('--rp-text-secondary', theme.textSecondary);
  style.setProperty('--rp-text-tertiary', theme.textTertiary);
  style.setProperty('--rp-bg-primary', theme.bgPrimary);
  style.setProperty('--rp-bg-secondary', theme.bgSecondary);
  style.setProperty('--rp-border', theme.borderColor);
  style.setProperty('--rp-radius', theme.borderRadius);
}
