import { useParams } from 'react-router';
import { DashboardLayout } from '@/components/Layouts/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { NavigateToWorkspace } from '../redirects';

export const WorkspaceRoute = () => {
  const auth = useAuth();
  const { workspaceId } = useParams();

  if (auth.status !== 'signed-in') return null;
  const workspace = auth.member.workspaces.find(({ id }) => id === workspaceId);
  if (!workspace) return <NavigateToWorkspace workspaceId={auth.workspace.id} />;

  return (
    <CurrentWorkspaceProvider workspace={workspace}>
      <DashboardLayout />
    </CurrentWorkspaceProvider>
  );
};
