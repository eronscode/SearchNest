import type { UpdateMeRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

const updateCurrentMember = async (body: UpdateMeRequest): Promise<void> => {
  await api.patch(ApiRoutes.me.base, body);
};

type UseUpdateCurrentMemberOptions = {
  onSuccess?: () => void;
  mutationConfig?: MutationConfig<typeof updateCurrentMember>;
};

export const useUpdateCurrentMember = ({
  onSuccess,
  mutationConfig,
}: UseUpdateCurrentMemberOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCurrentMember,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: appQueryKeys.currentMember.all() });
      onSuccess?.();
    },
    onError: handleApiError,
    ...mutationConfig,
  });
};
