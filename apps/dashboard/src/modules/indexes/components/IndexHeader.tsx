import { RowsIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { Routes } from '@/config/routes';
import { formatNumber } from '@/utils/format';
import type { SearchIndex } from '../types';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { IndexStatusBadge } from './IndexStatusBadge';

export type IndexHeaderProps = { workspaceId: string; index: SearchIndex; actions?: ReactNode };

export const IndexHeader = ({ workspaceId, index, actions }: IndexHeaderProps) => {
  const { t } = useTranslation('indexes');

  return (
    <header className="grid gap-3">
      <Breadcrumbs
        crumbs={[
          { label: t('title.manage'), to: generatePath(Routes.workspace.indexes, { workspaceId }) },
          { label: index.name },
        ]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1>{index.name}</h1>
            <IndexStatusBadge status={index.status} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-fg-2">
            <span className="flex items-center gap-1.5">
              <RowsIcon aria-hidden className="size-4 text-fg-3" />
              {t('header.records', {
                count: index.recordCount,
                formatted: formatNumber(index.recordCount),
              })}
            </span>
          </div>
        </div>
        {actions}
      </div>
    </header>
  );
};
