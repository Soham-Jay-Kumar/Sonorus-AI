import { useCallback, useEffect, useState } from 'react';
import {
  ENABLED_STORAGE_KEY,
  getEnabled,
  setEnabled,
} from '@/services/enabledStorage';

export function useEnabled() {
  const [enabled, setEnabledState] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    void getEnabled().then((value) => {
      if (!active) return;
      setEnabledState(value);
      setReady(true);
    });

    const onStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local' || !changes[ENABLED_STORAGE_KEY]) return;
      const next = changes[ENABLED_STORAGE_KEY].newValue !== false;
      setEnabledState(next);
      setReady(true);
    };

    chrome.storage.onChanged.addListener(onStorageChange);
    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(onStorageChange);
    };
  }, []);

  const updateEnabled = useCallback(async (next: boolean) => {
    setEnabledState(next);
    setReady(true);
    await setEnabled(next);
  }, []);

  return { enabled, ready, setEnabled: updateEnabled };
}
