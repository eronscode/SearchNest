import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink } from 'react-router';
import { Routes } from '@/config/routes';
import { ImportDataButton } from '@/modules/imports/components/ImportDataButton';
import { ImportStatusCard } from '@/modules/imports/components/ImportStatusCard';
import { type Import, isActive } from '@/modules/imports/types';
import { cn } from '@/utils/cn';
import type { SearchIndex } from '../types';

export type DataView = 'records' | 'fields' | 'imports';

const VIEWS = [
  { view: 'records', route: Routes.workspace.indexData },
  { view: 'fields', route: Routes.workspace.indexFields },
  { view: 'imports', route: Routes.workspace.indexImports },
] as const;

export type DataViewSwitchProps = { workspaceId: string; indexId: string };

export const DataViewSwitch = ({ workspaceId, indexId }: DataViewSwitchProps) => {
  const { t } = useTranslation('indexes');

  return (
    <nav
      aria-label={t('data.label')}
      className="flex rounded-control border border-line bg-surface-2 p-0.5"
    >
      {VIEWS.map((item) => (
        <NavLink
          key={item.view}
          end
          to={generatePath(item.route, { workspaceId, indexId })}
          className={({ isActive }) =>
            cn(
              'rounded-[calc(var(--radius-control)-2px)] px-3 py-1.5 text-[13px] font-medium hover:no-underline',
              isActive ? 'bg-surface text-fg shadow-card' : 'text-fg-2 hover:text-fg',
            )
          }
        >
          {t(`data.${item.view}`)}
        </NavLink>
      ))}
    </nav>
  );
};

export type DataSectionProps = {
  workspaceId: string;
  index: SearchIndex;
  imports: readonly Import[];
  isEditingFields?: boolean;
  children: ReactNode;
};

export const DataSection = ({
  workspaceId,
  index,
  imports,
  isEditingFields,
  children,
}: DataSectionProps) => {
  const isChangingFields = imports.some((item) => item.kind === 'change_fields' && isActive(item));

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <ImportStatusCard imports={imports} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DataViewSwitch workspaceId={workspaceId} indexId={index.id} />
        <ImportDataButton
          workspaceId={workspaceId}
          index={index}
          blockedReason={
            isEditingFields ? 'editing-fields' : isChangingFields ? 'field-changes' : undefined
          }
        />
      </div>
      {children}
    </div>
  );
};
