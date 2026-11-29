import type { UploadResponse } from '@searchnest/contracts';
import type { CreateUploadResult } from '@/modules/imports/application/command/create-upload/create-upload.command.js';

export const UploadResponseMapper = {
  toResponse(upload: CreateUploadResult): UploadResponse {
    return {
      uploadId: upload.uploadId,
      url: upload.url,
      method: upload.method,
      headers: upload.headers,
      expiresAt: upload.expiresAt.toISOString(),
    };
  },
};
