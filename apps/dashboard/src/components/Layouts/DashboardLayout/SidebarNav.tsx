import { useTranslation } from 'react-i18next';
import { generatePath, NavLink } from 'react-router';
import { MAIN_NAV } from '@/config/navigation';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { usePermissions } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';

export type SidebarNavProps = { onNavigate?: () => void };

export const SidebarNav = ({ onNavigate }: SidebarNavProps) => {
  const { t: tc } = useTranslation('common');
  const { can } = usePermissions();
  const { id: workspaceId } = useCurrentWorkspace();
  const items = MAIN_NAV.filter((item) => !item.permission || can(item.permission));

  return (
    <nav aria-label={tc('nav.main')} className="grid gap-0.5">
      {items.map(({ path, labelKey, Icon }) => (
        <NavLink
          key={path}
          to={generatePath(path, { workspaceId })}
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex h-8 items-center gap-2.5 rounded-control px-2 text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg hover:no-underline',
              isActive && 'bg-surface-2 font-medium text-fg',
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon aria-hidden className="size-4" weight={isActive ? 'fill' : 'regular'} />
              {tc(labelKey)}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
