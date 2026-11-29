import { useTranslation } from 'react-i18next';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { getInitials } from '@/utils/initials';

export const WorkspaceCard = () => {
  const { t: tc } = useTranslation('common');
  const workspace = useCurrentWorkspace();

  return (
    <div className="flex items-center gap-2.5 rounded-panel border border-line bg-surface-2 p-2">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-control bg-accent text-xs font-semibold text-on-accent"
      >
        {getInitials(workspace.name)}
      </span>
      <span className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{workspace.name}</span>
        <span className="text-xs text-fg-3">{tc('nav.workspace')}</span>
      </span>
    </div>
  );
};
