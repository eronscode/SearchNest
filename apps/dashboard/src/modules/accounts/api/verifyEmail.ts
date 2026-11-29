import { useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';

const verifyEmail = async (token: string): Promise<null> => {
  await api.post(ApiRoutes.auth.verifyEmail, { token });
  return null;
};

export const useVerifyEmail = (token: string) =>
  useQuery({
    queryKey: appQueryKeys.emailVerification.byToken(token),
    queryFn: () => verifyEmail(token),
    enabled: Boolean(token),
    staleTime: Infinity,
  });
