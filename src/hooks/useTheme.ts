import { useCallback, useEffect, useState } from 'react';
import { loadThemeSettings, saveThemeSettings } from '@/services/themeStorage';
import {
  DEFAULT_THEME_SETTINGS,
  THEME_STORAGE_KEY,
  type AccentColorId,
  type ThemeMode,
  type ThemeSettings,
} from '@/types/theme';
import { applyTheme, applyThemeToDocument } from '@/utils/theme';

interface UseThemeOptions {
  syncDocument?: boolean;
}

export function useTheme(themeRoot: HTMLElement | null, options: UseThemeOptions = {}) {
  const { syncDocument = false } = options;

  const applyAll = useCallback(
    (settings: ThemeSettings) => {
      if (themeRoot) applyTheme(themeRoot, settings);
      if (syncDocument) applyThemeToDocument(settings);
    },
    [themeRoot, syncDocument],
  );
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_THEME_SETTINGS);

  useEffect(() => {
    let active = true;

    void loadThemeSettings().then((loaded) => {
      if (!active) return;
      setSettings(loaded);
      applyAll(loaded);
    });

    return () => {
      active = false;
    };
  }, [themeRoot, applyAll]);

  useEffect(() => {
    const onStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local' || !changes[THEME_STORAGE_KEY]) return;

      const next =
        (changes[THEME_STORAGE_KEY].newValue as ThemeSettings | undefined) ??
        DEFAULT_THEME_SETTINGS;

      setSettings(next);
      applyAll(next);
    };

    chrome.storage.onChanged.addListener(onStorageChange);
    return () => chrome.storage.onChanged.removeListener(onStorageChange);
  }, [applyAll]);

  const setMode = useCallback(
    (mode: ThemeMode) => {
      setSettings((current) => {
        const next = { ...current, mode };
        applyAll(next);
        void saveThemeSettings(next);
        return next;
      });
    },
    [applyAll],
  );

  const setAccent = useCallback(
    (accent: AccentColorId) => {
      setSettings((current) => {
        const next = { ...current, accent };
        applyAll(next);
        void saveThemeSettings(next);
        return next;
      });
    },
    [applyAll],
  );

  return {
    settings,
    setMode,
    setAccent,
  };
}
