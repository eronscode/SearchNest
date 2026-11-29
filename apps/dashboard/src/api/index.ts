import { API_VERSION } from '@/config/constants';
import { Entities } from './entities';

const BASE_PATH = `/${API_VERSION}`;

export const ApiRoutes = {
  auth: {
    signUp: `${BASE_PATH}/${Entities.AUTH}/sign-up`,
    verifyEmail: `${BASE_PATH}/${Entities.AUTH}/verify-email`,
    verificationEmail: `${BASE_PATH}/${Entities.AUTH}/verification-email`,
    passwordReset: `${BASE_PATH}/${Entities.AUTH}/password-reset`,
    resetPassword: `${BASE_PATH}/${Entities.AUTH}/reset-password`,
    logIn: `${BASE_PATH}/${Entities.AUTH}/log-in`,
    refresh: `${BASE_PATH}/${Entities.AUTH}/refresh`,
    logOut: `${BASE_PATH}/${Entities.AUTH}/log-out`,
  },
  me: {
    base: `${BASE_PATH}/${Entities.ME}`,
  },
  workspaces: {
    base: `${BASE_PATH}/${Entities.WORKSPACES}`,
    byId: (workspaceId: string) => `${BASE_PATH}/${Entities.WORKSPACES}/${workspaceId}`,
  },
} as const;

export const AUTH_BASE_PATH = `${BASE_PATH}/${Entities.AUTH}/`;
