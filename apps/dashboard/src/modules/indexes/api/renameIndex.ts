import type { UpdateIndexRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

type RenameIndexVariables = { workspaceId: string; indexId: string; body: UpdateIndexRequest };

const renameIndex = async ({ workspaceId, indexId, body }: RenameIndexVariables): Promise<void> => {
  await api.patch(ApiRoutes.indexes.byId(workspaceId, indexId), body);
};

type UseRenameIndexOptions = {
  onSuccess?: () => void;
  mutationConfig?: MutationConfig<typeof renameIndex>;
};

export const useRenameIndex = ({ onSuccess, mutationConfig }: UseRenameIndexOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameIndex,
    onSuccess: async (_data, { workspaceId }) => {
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.all(workspaceId) });
      onSuccess?.();
    },
    onError: handleApiError,
    ...mutationConfig,
  });
};
