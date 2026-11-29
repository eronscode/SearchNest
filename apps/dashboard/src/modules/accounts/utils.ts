import type { AccessTokenResponse } from '@searchnest/contracts';
import type { QueryClient } from '@tanstack/react-query';
import { appQueryKeys } from '@/config/queryKeys';
import { setAccessToken } from '@/lib/axios/token-store';

export const applySession = (queryClient: QueryClient, session: AccessTokenResponse) => {
  setAccessToken(session.accessToken);
  queryClient.setQueryData(appQueryKeys.session.current(), session);
};

export const clearSession = (queryClient: QueryClient) => {
  setAccessToken(null);
  queryClient.setQueryData(appQueryKeys.session.current(), null);
  queryClient.removeQueries({ queryKey: appQueryKeys.currentMember.all() });
};

export const getSafeRedirect = (redirect: string | null) =>
  redirect?.startsWith('/') && !redirect.startsWith('//') ? redirect : null;
