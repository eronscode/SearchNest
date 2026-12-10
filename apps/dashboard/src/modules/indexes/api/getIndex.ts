import { queryOptions, useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { SearchIndex } from '../types';

const getIndex = async (
  workspaceId: string,
  indexId: string,
  signal?: AbortSignal,
): Promise<SearchIndex> => {
  const response = await api.get<SearchIndex>(ApiRoutes.indexes.byId(workspaceId, indexId), {
    signal,
  });
  return response.data;
};

export const getIndexQueryOptions = (workspaceId: string, indexId: string) =>
  queryOptions({
    queryKey: appQueryKeys.indexes.detail(workspaceId, indexId),
    queryFn: ({ signal }) => getIndex(workspaceId, indexId, signal),
  });

export const useGetIndex = (workspaceId: string, indexId: string) =>
  useQuery(getIndexQueryOptions(workspaceId, indexId));
