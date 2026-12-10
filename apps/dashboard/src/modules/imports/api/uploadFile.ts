import type { UploadResponse } from '@searchnest/contracts';
import Axios from 'axios';

export const uploadFile = async (
  target: UploadResponse,
  file: File,
  onProgress: (share: number) => void,
): Promise<void> => {
  await Axios.request({
    method: target.method,
    url: target.url,
    data: file,
    headers: target.headers,
    onUploadProgress: ({ loaded }) => onProgress(file.size === 0 ? 1 : loaded / file.size),
  });
};
