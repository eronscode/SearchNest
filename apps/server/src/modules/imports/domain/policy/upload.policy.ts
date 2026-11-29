import type { FieldError } from '@/shared/errors/app-error.js';
import { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';

export class UploadPolicy {
  static readonly URL_LIFETIME_SECONDS = 15 * 60;

  static problems(fileName: string, sizeBytes: number, maxBytes: number): FieldError[] {
    const problems: FieldError[] = [];
    if (!UploadFormat.fromFileName(fileName)) {
      problems.push({ pointer: '#/fileName', detail: 'Upload a CSV or JSON file' });
    }
    if (sizeBytes > maxBytes) {
      problems.push({
        pointer: '#/sizeBytes',
        detail: `The file is larger than ${UploadPolicy.megabytes(maxBytes)}`,
      });
    }
    return problems;
  }

  private static megabytes(bytes: number): string {
    return `${Math.floor(bytes / (1024 * 1024))} MB`;
  }
}
