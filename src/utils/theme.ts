import { ACCENT_PRESETS, type ThemeSettings } from '@/types/theme';

const DARK_PALETTE = {
  bg: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  text: '#FFFFFF',
  textRgb: '255 255 255',
  explanation: '#FFFFFF',
  explanationRgb: '255 255 255',
  muted: '#CBD5E1',
  mutedRgb: '203 213 225',
  errorBg: 'rgba(239, 68, 68, 0.12)',
  errorBorder: 'rgba(239, 68, 68, 0.35)',
  errorTitle: '#FECACA',
  errorText: 'rgba(254, 202, 202, 0.85)',
  shadow: 'rgba(0, 0, 0, 0.4)',
};

const LIGHT_PALETTE = {
  bg: '#FAFAF9',
  surface: '#F1F5F9',
  border: '#E2E8F0',
  text: '#0F172A',
  textRgb: '15 23 42',
  explanation: '#0F172A',
  explanationRgb: '15 23 42',
  muted: '#64748B',
  mutedRgb: '100 116 139',
  errorBg: 'rgba(239, 68, 68, 0.08)',
  errorBorder: 'rgba(239, 68, 68, 0.25)',
  errorTitle: '#B91C1C',
  errorText: '#991B1B',
  shadow: 'rgba(15, 23, 42, 0.12)',
};

export function getAccentColors(accentId: ThemeSettings['accent']) {
  const preset = ACCENT_PRESETS.find((item) => item.id === accentId);
  return preset ?? ACCENT_PRESETS[0];
}

export function themeSettingsToCssVars(settings: ThemeSettings): Record<string, string> {
  const palette = settings.mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const accent = getAccentColors(settings.accent);

  return {
    '--sonorus-bg': palette.bg,
    '--sonorus-surface': palette.surface,
    '--sonorus-border': palette.border,
    '--sonorus-text': palette.text,
    '--sonorus-text-rgb': palette.textRgb,
    '--sonorus-explanation': palette.explanation,
    '--sonorus-explanation-rgb': palette.explanationRgb,
    '--sonorus-muted': palette.muted,
    '--sonorus-muted-rgb': palette.mutedRgb,
    '--sonorus-accent': accent.color,
    '--sonorus-accent-hover': accent.hover,
    '--sonorus-error-bg': palette.errorBg,
    '--sonorus-error-border': palette.errorBorder,
    '--sonorus-error-title': palette.errorTitle,
    '--sonorus-error-text': palette.errorText,
    '--sonorus-shadow': palette.shadow,
  };
}

export function applyTheme(element: HTMLElement, settings: ThemeSettings): void {
  const palette = settings.mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const vars = themeSettingsToCssVars(settings);
  for (const [key, value] of Object.entries(vars)) {
    element.style.setProperty(key, value);
  }
  element.dataset.themeMode = settings.mode;
  element.dataset.themeAccent = settings.accent;
  element.style.color = palette.text;
}

export function applyThemeToDocument(settings: ThemeSettings): void {
  applyTheme(document.documentElement, settings);
}
