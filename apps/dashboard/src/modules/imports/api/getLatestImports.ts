import type { ImportListResponse } from '@searchnest/contracts';
import { useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import { type Import, pollInterval } from '../types';

const getLatestImports = async (workspaceId: string, signal?: AbortSignal): Promise<Import[]> => {
  const response = await api.get<ImportListResponse>(ApiRoutes.imports.latest(workspaceId), {
    signal,
  });
  return response.data.imports;
};

export const useGetLatestImports = (workspaceId: string) =>
  useQuery({
    queryKey: appQueryKeys.imports.latest(workspaceId),
    queryFn: ({ signal }) => getLatestImports(workspaceId, signal),
    refetchInterval: ({ state }) => pollInterval(state.data),
  });
