export function updateActionBadge(enabled: boolean): void {
  if (enabled) {
    void chrome.action.setBadgeText({ text: '' });
    void chrome.action.setTitle({ title: 'Sonorus AI — On' });
    return;
  }

  void chrome.action.setBadgeText({ text: 'OFF' });
  void chrome.action.setBadgeBackgroundColor({ color: '#64748B' });
  void chrome.action.setTitle({ title: 'Sonorus AI — Off' });
}
