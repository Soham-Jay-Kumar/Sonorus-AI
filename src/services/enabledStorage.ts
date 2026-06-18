export const ENABLED_STORAGE_KEY = 'extensionEnabled';

export async function getEnabled(): Promise<boolean> {
  const result = await chrome.storage.local.get(ENABLED_STORAGE_KEY);
  const value = result[ENABLED_STORAGE_KEY];
  return value !== false;
}

export async function setEnabled(enabled: boolean): Promise<void> {
  await chrome.storage.local.set({ [ENABLED_STORAGE_KEY]: enabled });
}

export async function toggleEnabled(): Promise<boolean> {
  const enabled = await getEnabled();
  const next = !enabled;
  await setEnabled(next);
  return next;
}
