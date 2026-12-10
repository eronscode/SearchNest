import { S3Client } from '@aws-sdk/client-s3';
import { Global, Module } from '@nestjs/common';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { FILE_STORAGE, type FileStorage } from './file-storage.js';
import { S3Storage } from './s3/s3.storage.js';

const unavailableStorage = (): FileStorage => {
  const fail = () => Promise.reject(new Error('S3_UPLOADS_BUCKET is not set'));
  return {
    createUploadUrl: fail,
    createDownloadUrl: fail,
    stat: fail,
    read: fail,
    write: fail,
    deletePrefix: fail,
  };
};

@Global()
@Module({
  providers: [
    {
      provide: FILE_STORAGE,
      inject: [CONFIG],
      useFactory: ({ aws }: Config): FileStorage => {
        if (!aws.uploadsBucket) return unavailableStorage();
        const options = { region: aws.region, forcePathStyle: aws.s3ForcePathStyle };
        const client = new S3Client(options);
        const signingClient = aws.s3PublicEndpoint
          ? new S3Client({ ...options, endpoint: aws.s3PublicEndpoint })
          : client;
        return new S3Storage(client, signingClient, aws.uploadsBucket);
      },
    },
  ],
  exports: [FILE_STORAGE],
})
export class StorageModule {}
