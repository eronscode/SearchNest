import type { AccessTokenResponse } from '@searchnest/contracts';
import Axios, { isAxiosError } from 'axios';
import { ApiRoutes } from '@/api';
import { API_URL } from '@/config/constants';
import { setAccessToken } from './token-store';

let pending: Promise<AccessTokenResponse | null> | null = null;

const requestRefresh = async (): Promise<AccessTokenResponse | null> => {
  try {
    const response = await Axios.post<AccessTokenResponse>(
      `${API_URL}${ApiRoutes.auth.refresh}`,
      undefined,
      { withCredentials: true },
    );
    setAccessToken(response.data.accessToken);
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      setAccessToken(null);
      return null;
    }
    throw error;
  }
};

export const refreshSession = () => {
  pending ??= requestRefresh().finally(() => {
    pending = null;
  });
  return pending;
};
