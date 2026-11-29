import type { PasswordResetRequest } from '@searchnest/contracts';
import { useMutation } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

const requestPasswordReset = async (body: PasswordResetRequest): Promise<void> => {
  await api.post(ApiRoutes.auth.passwordReset, body);
};

type UseRequestPasswordResetOptions = {
  onSuccess?: (body: PasswordResetRequest) => void;
  mutationConfig?: MutationConfig<typeof requestPasswordReset>;
};

export const useRequestPasswordReset = ({
  onSuccess,
  mutationConfig,
}: UseRequestPasswordResetOptions = {}) =>
  useMutation({
    mutationFn: requestPasswordReset,
    onSuccess: (_data, body) => onSuccess?.(body),
    onError: handleApiError,
    ...mutationConfig,
  });
