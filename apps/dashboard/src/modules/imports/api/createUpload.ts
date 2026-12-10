import type { CreateUploadRequest, UploadResponse } from '@searchnest/contracts';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';

export const createUpload = async (
  workspaceId: string,
  indexId: string,
  body: CreateUploadRequest,
): Promise<UploadResponse> => {
  const response = await api.post<UploadResponse>(
    ApiRoutes.imports.uploads(workspaceId, indexId),
    body,
  );
  return response.data;
};
