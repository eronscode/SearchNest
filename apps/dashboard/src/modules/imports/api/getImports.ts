import type { ImportListResponse } from '@searchnest/contracts';
import { useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import { type Import, pollInterval } from '../types';

const getImports = async (
  workspaceId: string,
  indexId: string,
  signal?: AbortSignal,
): Promise<Import[]> => {
  const response = await api.get<ImportListResponse>(ApiRoutes.imports.list(workspaceId, indexId), {
    signal,
  });
  return response.data.imports;
};

export const useGetImports = (workspaceId: string, indexId: string) =>
  useQuery({
    queryKey: appQueryKeys.imports.list(workspaceId, indexId),
    queryFn: ({ signal }) => getImports(workspaceId, indexId, signal),
    refetchInterval: ({ state }) => pollInterval(state.data),
  });
