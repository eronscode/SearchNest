import type { ImportResponse } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import { handleApiError } from '@/utils/api';

export type IndexJob = 'delete-records' | 'start-over';

type QueueIndexJobVariables = { workspaceId: string; indexId: string; job: IndexJob };

const queueIndexJob = async ({
  workspaceId,
  indexId,
  job,
}: QueueIndexJobVariables): Promise<ImportResponse> => {
  const url =
    job === 'delete-records'
      ? ApiRoutes.indexes.records(workspaceId, indexId)
      : ApiRoutes.indexes.fields(workspaceId, indexId);
  const response = await api.delete<ImportResponse>(url);
  return response.data;
};

export const useQueueIndexJob = ({ onSuccess }: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: queueIndexJob,
    onSuccess: async (_job, { workspaceId }) => {
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.imports.all(workspaceId) });
      onSuccess?.();
    },
    onError: handleApiError,
  });
};
