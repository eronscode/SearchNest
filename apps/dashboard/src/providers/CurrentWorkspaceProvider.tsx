import { type ReactNode, useEffect } from 'react';
import { CurrentWorkspaceContext } from '@/context/current-workspace.context';
import type { Workspace } from '@/modules/accounts/types';
import { saveLastWorkspaceId } from '@/utils/lastWorkspace';

export type CurrentWorkspaceProviderProps = { workspace: Workspace; children: ReactNode };

export const CurrentWorkspaceProvider = ({
  workspace,
  children,
}: CurrentWorkspaceProviderProps) => {
  useEffect(() => {
    saveLastWorkspaceId(workspace.id);
  }, [workspace.id]);

  return (
    <CurrentWorkspaceContext.Provider value={workspace}>
      {children}
    </CurrentWorkspaceContext.Provider>
  );
};
