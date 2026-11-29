import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { NavigateToWorkspace } from './NavigateToWorkspace';

export const WorkspaceIndexRedirect = () => {
  const { id } = useCurrentWorkspace();
  return <NavigateToWorkspace workspaceId={id} />;
};
