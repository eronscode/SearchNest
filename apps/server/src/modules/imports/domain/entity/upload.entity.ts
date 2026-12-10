import { newId } from '@/shared/ids.js';
import {
  InvalidUploadError,
  UploadAlreadyUsedError,
} from '@/modules/imports/domain/error/imports.errors.js';
import { UploadPolicy } from '@/modules/imports/domain/policy/upload.policy.js';
import { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';

export type UploadProps = {
  id: string;
  workspaceId: string;
  indexId: string;
  storageKey: string;
  fileName: string;
  format: UploadFormat;
  sizeBytes: number;
  expiresAt: Date;
  usedAt: Date | null;
  createdByMemberId: string | null;
};

export class Upload {
  private constructor(private readonly props: UploadProps) {}

  static issue(input: {
    workspaceId: string;
    indexId: string;
    fileName: string;
    sizeBytes: number;
    createdByMemberId: string;
    maxBytes: number;
    now: Date;
  }): Upload {
    const problems = UploadPolicy.problems(input.fileName, input.sizeBytes, input.maxBytes);
    const format = UploadFormat.fromFileName(input.fileName);
    if (problems.length > 0 || !format) throw new InvalidUploadError(problems);
    const id = newId();
    return new Upload({
      id,
      workspaceId: input.workspaceId,
      indexId: input.indexId,
      storageKey: `${Upload.folder(input.workspaceId, input.indexId)}${id}${format.extension}`,
      fileName: input.fileName,
      format,
      sizeBytes: input.sizeBytes,
      expiresAt: new Date(input.now.getTime() + UploadPolicy.URL_LIFETIME_SECONDS * 1000),
      usedAt: null,
      createdByMemberId: input.createdByMemberId,
    });
  }

  static folder(workspaceId: string, indexId: string): string {
    return `uploads/${workspaceId}/${indexId}/`;
  }

  static restore(props: UploadProps): Upload {
    return new Upload({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get workspaceId(): string {
    return this.props.workspaceId;
  }

  get indexId(): string {
    return this.props.indexId;
  }

  get storageKey(): string {
    return this.props.storageKey;
  }

  get fileName(): string {
    return this.props.fileName;
  }

  get format(): UploadFormat {
    return this.props.format;
  }

  get sizeBytes(): number {
    return this.props.sizeBytes;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get usedAt(): Date | null {
    return this.props.usedAt;
  }

  get createdByMemberId(): string | null {
    return this.props.createdByMemberId;
  }

  use(now: Date): void {
    if (this.props.usedAt) throw new UploadAlreadyUsedError();
    this.props.usedAt = now;
  }
}
