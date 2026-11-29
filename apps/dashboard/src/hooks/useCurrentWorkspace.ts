import { useContext } from 'react';
import { CurrentWorkspaceContext } from '@/context/current-workspace.context';

export const useCurrentWorkspace = () => {
  const workspace = useContext(CurrentWorkspaceContext);
  if (!workspace) throw new Error('useCurrentWorkspace must be used inside a Workspace route');
  return workspace;
};
