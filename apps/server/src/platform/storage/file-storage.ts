import type { Readable } from 'node:stream';

export type UploadTarget = {
  url: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresAt: Date;
};

export interface FileStorage {
  createUploadUrl(input: {
    key: string;
    contentType: string;
    sizeBytes: number;
    expiresInSeconds: number;
  }): Promise<UploadTarget>;
  createDownloadUrl(input: {
    key: string;
    fileName: string;
    expiresInSeconds: number;
  }): Promise<string>;
  stat(key: string): Promise<{ sizeBytes: number } | undefined>;
  read(key: string): Promise<Readable>;
  write(key: string, body: Readable, contentType: string): Promise<void>;
  deletePrefix(prefix: string): Promise<void>;
}

export const FILE_STORAGE = Symbol('FILE_STORAGE');
