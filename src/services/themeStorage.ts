import {
  ACCENT_PRESETS,
  DEFAULT_THEME_SETTINGS,
  THEME_STORAGE_KEY,
  type ThemeSettings,
} from '@/types/theme';

export async function loadThemeSettings(): Promise<ThemeSettings> {
  const result = await chrome.storage.local.get(THEME_STORAGE_KEY);
  const stored = result[THEME_STORAGE_KEY] as ThemeSettings | undefined;

  if (!stored?.mode || !stored?.accent) {
    return DEFAULT_THEME_SETTINGS;
  }

  const accentValid = ACCENT_PRESETS.some((preset) => preset.id === stored.accent);
  const modeValid = stored.mode === 'dark' || stored.mode === 'light';

  if (!accentValid || !modeValid) {
    return DEFAULT_THEME_SETTINGS;
  }

  return stored;
}

export async function saveThemeSettings(settings: ThemeSettings): Promise<void> {
  await chrome.storage.local.set({ [THEME_STORAGE_KEY]: settings });
}
