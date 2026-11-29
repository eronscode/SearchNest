import type { CreateWorkspaceRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';
import type { Workspace } from '../types';

const createWorkspace = async (body: CreateWorkspaceRequest): Promise<Workspace> => {
  const response = await api.post<Workspace>(ApiRoutes.workspaces.base, body);
  return response.data;
};

type UseCreateWorkspaceOptions = { mutationConfig?: MutationConfig<typeof createWorkspace> };

export const useCreateWorkspace = ({ mutationConfig }: UseCreateWorkspaceOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createWorkspace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appQueryKeys.currentMember.all() }),
    onError: handleApiError,
    ...mutationConfig,
  });
};
