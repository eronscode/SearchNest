import type { IndexListResponse } from '@searchnest/contracts';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { SearchIndex } from '../types';

const getIndexes = async (workspaceId: string, signal?: AbortSignal): Promise<SearchIndex[]> => {
  const response = await api.get<IndexListResponse>(ApiRoutes.indexes.list(workspaceId), {
    signal,
  });
  return response.data.indexes;
};

export const getIndexesQueryOptions = (workspaceId: string) =>
  queryOptions({
    queryKey: appQueryKeys.indexes.list(workspaceId),
    queryFn: ({ signal }) => getIndexes(workspaceId, signal),
  });

export const useGetIndexes = (workspaceId: string) => useQuery(getIndexesQueryOptions(workspaceId));
