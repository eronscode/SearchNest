import { ChartBarIcon, CodeIcon, DatabaseIcon, type Icon, LayoutIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink } from 'react-router';
import { Routes } from '@/config/routes';
import { cn } from '@/utils/cn';

const LIVE_TABS = [{ key: 'data', route: Routes.workspace.indexData, Icon: DatabaseIcon }] as const;

const COMING_SOON: readonly { key: 'search-page' | 'install' | 'insights'; Icon: Icon }[] = [
  { key: 'search-page', Icon: LayoutIcon },
  { key: 'install', Icon: CodeIcon },
  { key: 'insights', Icon: ChartBarIcon },
];

const tabClass =
  'flex h-10 items-center gap-1.5 border-b-2 px-1 text-[13px] font-medium whitespace-nowrap [&>svg]:size-4';

export type IndexTabsProps = { workspaceId: string; indexId: string };

export const IndexTabs = ({ workspaceId, indexId }: IndexTabsProps) => {
  const { t } = useTranslation('indexes');

  return (
    <nav
      aria-label={t('tabs.label')}
      className="relative flex gap-5 overflow-x-auto border-b border-line [scrollbar-width:none]"
    >
      {LIVE_TABS.map(({ key, route, Icon }) => (
        <NavLink
          key={key}
          to={generatePath(route, { workspaceId, indexId })}
          className={({ isActive }) =>
            cn(
              tabClass,
              'hover:no-underline',
              isActive ? 'border-accent text-fg' : 'border-transparent text-fg-2 hover:text-fg',
            )
          }
        >
          <Icon aria-hidden />
          {t(`tabs.${key}`)}
        </NavLink>
      ))}
      {COMING_SOON.map(({ key, Icon }) => (
        <span
          key={key}
          aria-disabled="true"
          title={t('tabs.coming-soon')}
          className={cn(tabClass, 'cursor-not-allowed border-transparent text-fg-3')}
        >
          <Icon aria-hidden />
          {t(`tabs.${key}`)}
          <span className="sr-only">({t('tabs.coming-soon')})</span>
        </span>
      ))}
    </nav>
  );
};
