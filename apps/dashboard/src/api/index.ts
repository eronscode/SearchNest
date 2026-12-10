import { API_VERSION } from '@/config/constants';
import { Entities } from './entities';

const BASE_PATH = `/${API_VERSION}`;

const workspacePath = (workspaceId: string) => `${BASE_PATH}/${Entities.WORKSPACES}/${workspaceId}`;
const indexPath = (workspaceId: string, indexId: string) =>
  `${workspacePath(workspaceId)}/${Entities.INDEXES}/${indexId}`;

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
  indexes: {
    list: (workspaceId: string) => `${workspacePath(workspaceId)}/${Entities.INDEXES}`,
    byId: (workspaceId: string, indexId: string) =>
      `${workspacePath(workspaceId)}/${Entities.INDEXES}/${indexId}`,
    fields: (workspaceId: string, indexId: string) => `${indexPath(workspaceId, indexId)}/fields`,
    records: (workspaceId: string, indexId: string) => `${indexPath(workspaceId, indexId)}/records`,
  },
  imports: {
    uploads: (workspaceId: string, indexId: string) =>
      `${indexPath(workspaceId, indexId)}/${Entities.UPLOADS}`,
    list: (workspaceId: string, indexId: string) =>
      `${indexPath(workspaceId, indexId)}/${Entities.IMPORTS}`,
    byId: (workspaceId: string, indexId: string, importId: string) =>
      `${indexPath(workspaceId, indexId)}/${Entities.IMPORTS}/${importId}`,
    rejectedRecords: (workspaceId: string, indexId: string, importId: string) =>
      `${indexPath(workspaceId, indexId)}/${Entities.IMPORTS}/${importId}/rejected-records`,
    rejectedFile: (workspaceId: string, indexId: string, importId: string) =>
      `${indexPath(workspaceId, indexId)}/${Entities.IMPORTS}/${importId}/rejected-file`,
    latest: (workspaceId: string) => `${workspacePath(workspaceId)}/${Entities.IMPORTS}/latest`,
  },
} as const;

export const AUTH_BASE_PATH = `${BASE_PATH}/${Entities.AUTH}/`;
