import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { appQueryKeys } from '@/config/queryKeys';
import { SEARCH_REFRESH_MS } from '../constants';
import { type Import, isActive } from '../types';

export const useRefreshWhenImportsSettle = (
  workspaceId: string,
  imports: readonly Import[] | undefined,
) => {
  const queryClient = useQueryClient();
  const finishedIds = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    if (!imports) return;
    const finished = new Set(imports.filter((item) => !isActive(item)).map((item) => item.id));
    const previous = finishedIds.current;
    finishedIds.current = finished;
    if (!previous || [...finished].every((id) => previous.has(id))) return;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.all(workspaceId) });
      void queryClient.invalidateQueries({ queryKey: appQueryKeys.imports.latest(workspaceId) });
    };
    refresh();
    const later = setTimeout(refresh, SEARCH_REFRESH_MS);
    return () => clearTimeout(later);
  }, [imports, queryClient, workspaceId]);
};
