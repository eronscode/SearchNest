import { Command } from '@nestjs/cqrs';
import type { UploadTarget } from '@/platform/storage/file-storage.js';

export type CreateUploadResult = UploadTarget & { uploadId: string };

export class CreateUploadCommand extends Command<CreateUploadResult> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
    readonly fileName: string,
    readonly sizeBytes: number,
  ) {
    super();
  }
}
