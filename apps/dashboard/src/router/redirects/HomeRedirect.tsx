import { useAuth } from '@/hooks/useAuth';
import { readLastWorkspaceId } from '@/utils/lastWorkspace';
import { NavigateToWorkspace } from './NavigateToWorkspace';

export const HomeRedirect = () => {
  const auth = useAuth();

  if (auth.status !== 'signed-in') return null;
  const lastId = readLastWorkspaceId();
  const lastUsed = auth.member.workspaces.find(({ id }) => id === lastId);
  return <NavigateToWorkspace workspaceId={(lastUsed ?? auth.workspace).id} />;
};
