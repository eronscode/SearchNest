import type { ResetPasswordRequest } from '@searchnest/contracts';
import { useMutation } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

const resetPassword = async (body: ResetPasswordRequest): Promise<void> => {
  await api.post(ApiRoutes.auth.resetPassword, body);
};

type UseResetPasswordOptions = {
  onSuccess?: () => void;
  mutationConfig?: MutationConfig<typeof resetPassword>;
};

export const useResetPassword = ({ onSuccess, mutationConfig }: UseResetPasswordOptions = {}) =>
  useMutation({
    mutationFn: resetPassword,
    onSuccess: () => onSuccess?.(),
    onError: handleApiError,
    ...mutationConfig,
  });
