const STORAGE_KEY = 'sn-last-workspace';

export const readLastWorkspaceId = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const saveLastWorkspaceId = (workspaceId: string) => {
  try {
    localStorage.setItem(STORAGE_KEY, workspaceId);
  } catch {
    return;
  }
};
