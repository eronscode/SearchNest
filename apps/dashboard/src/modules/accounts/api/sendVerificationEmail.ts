import type { VerificationEmailRequest } from '@searchnest/contracts';
import { useMutation } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';

const sendVerificationEmail = async (body: VerificationEmailRequest): Promise<void> => {
  await api.post(ApiRoutes.auth.verificationEmail, body);
};

type UseSendVerificationEmailOptions = {
  onSuccess?: (body: VerificationEmailRequest) => void;
  mutationConfig?: MutationConfig<typeof sendVerificationEmail>;
};

export const useSendVerificationEmail = ({
  onSuccess,
  mutationConfig,
}: UseSendVerificationEmailOptions = {}) =>
  useMutation({
    mutationFn: sendVerificationEmail,
    onSuccess: (_data, body) => onSuccess?.(body),
    onError: handleApiError,
    ...mutationConfig,
  });
