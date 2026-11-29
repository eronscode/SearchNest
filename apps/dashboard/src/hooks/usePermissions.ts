import { can as hasPermission, type Permission } from '@searchnest/authorization';
import { useCurrentWorkspace } from './useCurrentWorkspace';

export const usePermissions = () => {
  const workspace = useCurrentWorkspace();

  return {
    role: workspace.role,
    permissions: workspace.permissions,
    can: (permission: Permission) => hasPermission(workspace.permissions, permission),
  };
};
