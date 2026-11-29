import type { UpdateWorkspaceRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

type UpdateWorkspaceVariables = { workspaceId: string; body: UpdateWorkspaceRequest };

const updateWorkspace = async ({ workspaceId, body }: UpdateWorkspaceVariables): Promise<void> => {
  await api.patch(ApiRoutes.workspaces.byId(workspaceId), body);
};

type UseUpdateWorkspaceOptions = {
  onSuccess?: () => void;
  mutationConfig?: MutationConfig<typeof updateWorkspace>;
};

export const useUpdateWorkspace = ({
  onSuccess,
  mutationConfig,
}: UseUpdateWorkspaceOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateWorkspace,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.currentMember.all() });
      onSuccess?.();
    },
    onError: handleApiError,
    ...mutationConfig,
  });
};
