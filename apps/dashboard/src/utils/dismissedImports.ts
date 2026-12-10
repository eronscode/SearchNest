const STORAGE_KEY = 'sn-dismissed-imports';
const MAX_KEPT = 100;

export const readDismissedImportIds = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

export const saveDismissedImportIds = (ids: readonly string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(-MAX_KEPT)));
  } catch {
    return;
  }
};
