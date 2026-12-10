import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import { handleApiError } from '@/utils/api';

type DeleteIndexVariables = { workspaceId: string; indexId: string };

const deleteIndex = async ({ workspaceId, indexId }: DeleteIndexVariables): Promise<void> => {
  await api.delete(ApiRoutes.indexes.byId(workspaceId, indexId));
};

export const useDeleteIndex = ({ onSuccess }: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteIndex,
    onSuccess: async (_data, { workspaceId, indexId }) => {
      queryClient.removeQueries({ queryKey: appQueryKeys.indexes.detail(workspaceId, indexId) });
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.list(workspaceId) });
      onSuccess?.();
    },
    onError: handleApiError,
  });
};
