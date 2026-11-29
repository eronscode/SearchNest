import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { AUTH_BASE_PATH } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { queryClient } from '@/lib/react-query';
import { refreshSession } from './refresh';
import { getAccessToken } from './token-store';

type RetriableRequestConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

export const onRequest = (config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
};

export const createResponseErrorHandler =
  (client: AxiosInstance) =>
  async (error: AxiosError): Promise<unknown> => {
    const config = error.config as RetriableRequestConfig | undefined;
    const canRefresh =
      error.response?.status === 401 &&
      config !== undefined &&
      !config.isRetry &&
      !config.url?.startsWith(AUTH_BASE_PATH);
    if (!canRefresh) throw error;

    config.isRetry = true;
    const session = await refreshSession();
    queryClient.setQueryData(appQueryKeys.session.current(), session);
    if (!session) throw error;

    config.headers.set('Authorization', `Bearer ${session.accessToken}`);
    return client.request(config);
  };
