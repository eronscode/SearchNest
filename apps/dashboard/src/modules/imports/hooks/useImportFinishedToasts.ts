import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Routes } from '@/config/routes';
import { formatNumber } from '@/utils/format';
import { type Import, isActive } from '../types';
import { fieldChangeResult, importTitle } from '../utils';

export const useImportFinishedToasts = (
  workspaceId: string,
  imports: readonly Import[] | undefined,
) => {
  const { t } = useTranslation('imports');
  const navigate = useNavigate();
  const activeIds = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    if (!imports) return;
    const previous = activeIds.current;
    activeIds.current = new Set(imports.filter(isActive).map((item) => item.id));
    if (!previous) return;
    for (const item of imports) {
      if (!previous.has(item.id) || item.status !== 'succeeded') continue;
      if (item.kind === 'change_fields') {
        toast.success(importTitle(item), { description: fieldChangeResult(item) });
        continue;
      }
      if (item.kind !== 'import') {
        toast.success(t('finished.done', { title: importTitle(item) }));
        continue;
      }
      toast.success(t('finished.imported', { file: importTitle(item) }), {
        description: t('finished.counts', {
          created: formatNumber(item.createdCount),
          updated: formatNumber(item.updatedCount),
          rejected: formatNumber(item.rejectedCount),
        }),
        action:
          item.rejectedCount > 0
            ? {
                label: t('finished.view-rejected'),
                onClick: () =>
                  void navigate(
                    generatePath(Routes.workspace.importDetail, {
                      workspaceId,
                      indexId: item.indexId,
                      importId: item.id,
                    }),
                  ),
              }
            : undefined,
      });
    }
  }, [imports, navigate, t, workspaceId]);
};
