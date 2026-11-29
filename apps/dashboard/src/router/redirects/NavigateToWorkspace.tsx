import { generatePath, Navigate } from 'react-router';
import { Routes } from '@/config/routes';

export type NavigateToWorkspaceProps = { workspaceId: string };

export const NavigateToWorkspace = ({ workspaceId }: NavigateToWorkspaceProps) => (
  <Navigate to={generatePath(Routes.workspace.indexes, { workspaceId })} replace />
);
