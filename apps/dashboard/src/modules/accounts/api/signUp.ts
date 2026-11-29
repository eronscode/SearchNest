import type { SignUpRequest } from '@searchnest/contracts';
import { useMutation } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

const signUp = async (body: SignUpRequest): Promise<void> => {
  await api.post(ApiRoutes.auth.signUp, body);
};

type UseSignUpOptions = {
  onSuccess?: (body: SignUpRequest) => void;
  mutationConfig?: MutationConfig<typeof signUp>;
};

export const useSignUp = ({ onSuccess, mutationConfig }: UseSignUpOptions = {}) =>
  useMutation({
    mutationFn: signUp,
    onSuccess: (_data, body) => onSuccess?.(body),
    onError: handleApiError,
    ...mutationConfig,
  });
