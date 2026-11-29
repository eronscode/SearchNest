import type { AccessTokenResponse, LogInRequest } from '@searchnest/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import { setAccessToken } from '@/lib/axios/token-store';
import type { MutationConfig } from '@/lib/react-query';
import { handleApiError } from '@/utils/api';
import { applySession } from '../utils';
import { getCurrentMemberQueryOptions } from './getCurrentMember';

const logIn = async (body: LogInRequest): Promise<AccessTokenResponse> => {
  const response = await api.post<AccessTokenResponse>(ApiRoutes.auth.logIn, body);
  return response.data;
};

type UseLogInOptions = { mutationConfig?: MutationConfig<typeof logIn> };

export const useLogIn = ({ mutationConfig }: UseLogInOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: LogInRequest) => {
      const session = await logIn(body);
      setAccessToken(session.accessToken);
      try {
        await queryClient.query(getCurrentMemberQueryOptions());
      } catch (error) {
        setAccessToken(null);
        throw error;
      }
      return session;
    },
    onSuccess: (session) => applySession(queryClient, session),
    onError: handleApiError,
    ...mutationConfig,
  });
};
