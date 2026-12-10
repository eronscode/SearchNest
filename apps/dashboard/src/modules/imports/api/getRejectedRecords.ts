import type { RejectedRecordListResponse } from '@searchnest/contracts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';

type RejectedRecordsParams = {
  workspaceId: string;
  indexId: string;
  importId: string;
  page: number;
};

const getRejectedRecords = async (
  { workspaceId, indexId, importId, page }: RejectedRecordsParams,
  signal?: AbortSignal,
): Promise<RejectedRecordListResponse> => {
  const response = await api.get<RejectedRecordListResponse>(
    ApiRoutes.imports.rejectedRecords(workspaceId, indexId, importId),
    { params: { page }, signal },
  );
  return response.data;
};

export const useGetRejectedRecords = (params: RejectedRecordsParams) =>
  useQuery({
    queryKey: appQueryKeys.imports.rejectedRecords(
      params.workspaceId,
      params.indexId,
      params.importId,
      params.page,
    ),
    queryFn: ({ signal }) => getRejectedRecords(params, signal),
    placeholderData: keepPreviousData,
  });
