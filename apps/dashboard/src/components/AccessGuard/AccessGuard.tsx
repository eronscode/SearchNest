import type { Permission } from '@searchnest/authorization';
import type { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';

export type AccessGuardProps = {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
};

export const AccessGuard = ({ permission, children, fallback = null }: AccessGuardProps) => {
  const { can } = usePermissions();
  return can(permission) ? children : fallback;
};
