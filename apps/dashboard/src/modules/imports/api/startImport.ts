import type { StartImportRequest } from '@searchnest/contracts';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import type { Import } from '../types';

export const startImport = async (
  workspaceId: string,
  indexId: string,
  body: StartImportRequest,
): Promise<Import> => {
  const response = await api.post<Import>(ApiRoutes.imports.list(workspaceId, indexId), body);
  return response.data;
};
