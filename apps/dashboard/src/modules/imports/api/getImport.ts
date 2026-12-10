import { useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import { type Import, pollInterval } from '../types';

type ImportIds = { workspaceId: string; indexId: string; importId: string };

const getImport = async (
  { workspaceId, indexId, importId }: ImportIds,
  signal?: AbortSignal,
): Promise<Import> => {
  const response = await api.get<Import>(ApiRoutes.imports.byId(workspaceId, indexId, importId), {
    signal,
  });
  return response.data;
};

export const useGetImport = (ids: ImportIds) =>
  useQuery({
    queryKey: appQueryKeys.imports.detail(ids.workspaceId, ids.indexId, ids.importId),
    queryFn: ({ signal }) => getImport(ids, signal),
    refetchInterval: ({ state }) => pollInterval(state.data && [state.data]),
  });
