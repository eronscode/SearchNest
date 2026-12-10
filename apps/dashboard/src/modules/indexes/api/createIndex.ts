import type { CreateIndexRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';
import type { SearchIndex } from '../types';

type CreateIndexVariables = { workspaceId: string; body: CreateIndexRequest };

const createIndex = async ({ workspaceId, body }: CreateIndexVariables): Promise<SearchIndex> => {
  const response = await api.post<SearchIndex>(ApiRoutes.indexes.list(workspaceId), body);
  return response.data;
};

type UseCreateIndexOptions = {
  onSuccess?: (index: SearchIndex) => void;
  mutationConfig?: MutationConfig<typeof createIndex>;
};

export const useCreateIndex = ({ onSuccess, mutationConfig }: UseCreateIndexOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createIndex,
    onSuccess: async (index, { workspaceId }) => {
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.list(workspaceId) });
      onSuccess?.(index);
    },
    onError: handleApiError,
    ...mutationConfig,
  });
};
