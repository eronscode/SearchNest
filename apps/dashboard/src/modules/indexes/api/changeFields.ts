import type { ChangeFieldsRequest, ChangeFieldsResponse } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { getProblem, handleApiError } from '@/utils/api';

type ChangeFieldsVariables = { workspaceId: string; indexId: string; body: ChangeFieldsRequest };

const changeFields = async ({
  workspaceId,
  indexId,
  body,
}: ChangeFieldsVariables): Promise<ChangeFieldsResponse> => {
  const response = await api.put<ChangeFieldsResponse>(
    ApiRoutes.indexes.fields(workspaceId, indexId),
    body,
  );
  return response.data;
};

type UseChangeFieldsOptions = {
  onSuccess?: () => void;
  mutationConfig?: MutationConfig<typeof changeFields>;
};

export const useChangeFields = ({ onSuccess, mutationConfig }: UseChangeFieldsOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeFields,
    onSuccess: async (_data, { workspaceId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: appQueryKeys.imports.all(workspaceId) }),
        queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.all(workspaceId) }),
      ]);
      onSuccess?.();
    },
    onError: (error) => {
      if (getProblem(error)?.code !== 'fields_changed') handleApiError(error);
    },
    ...mutationConfig,
  });
};
