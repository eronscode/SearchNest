import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { IndexRecordPage } from '../types';

export type RecordsParams = {
  workspaceId: string;
  indexId: string;
  search: string;
  after: string | null;
};

const getRecords = async (
  { workspaceId, indexId, search, after }: RecordsParams,
  signal?: AbortSignal,
): Promise<IndexRecordPage> => {
  const response = await api.get<IndexRecordPage>(ApiRoutes.indexes.records(workspaceId, indexId), {
    params: { q: search || undefined, after: after ?? undefined },
    signal,
  });
  return response.data;
};

export const useGetRecords = (params: RecordsParams) =>
  useQuery({
    queryKey: appQueryKeys.indexes.records(
      params.workspaceId,
      params.indexId,
      params.search,
      params.after,
    ),
    queryFn: ({ signal }) => getRecords(params, signal),
    placeholderData: keepPreviousData,
  });
