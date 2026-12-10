import { once } from 'node:events';
import { PassThrough } from 'node:stream';
import { Inject, Injectable } from '@nestjs/common';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import type { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';

export type RejectedRow = {
  rowNumber: number | null;
  reason: string;
  raw: Record<string, unknown>;
};

const ROW_COLUMN = '_row';
const REASON_COLUMN = '_reason';

const csvValue = (value: unknown): string => {
  const text =
    value === null || value === undefined
      ? ''
      : typeof value === 'string'
        ? value
        : JSON.stringify(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const csvLine = (values: readonly unknown[]): string => `${values.map(csvValue).join(',')}\n`;

export class RejectedFileWriter {
  private readonly stream = new PassThrough();
  private readonly written: Promise<void>;
  private failure: unknown;
  private count = 0;

  constructor(
    storage: FileStorage,
    readonly key: string,
    private readonly format: UploadFormat,
    private readonly columns: readonly string[],
  ) {
    this.stream.on('error', () => undefined);
    this.written = storage.write(key, this.stream, format.contentType);
    this.written.catch((error: unknown) => {
      this.failure = error;
      this.stream.destroy(error instanceof Error ? error : new Error(String(error)));
    });
  }

  async add(row: RejectedRow): Promise<void> {
    if (this.format.name === 'csv') {
      if (this.count === 0) await this.push(csvLine([...this.columns, ROW_COLUMN, REASON_COLUMN]));
      await this.push(
        csvLine([...this.columns.map((column) => row.raw[column]), row.rowNumber, row.reason]),
      );
    } else {
      const record = { ...row.raw, [ROW_COLUMN]: row.rowNumber, [REASON_COLUMN]: row.reason };
      await this.push(`${this.count === 0 ? '[\n' : ',\n'}${JSON.stringify(record)}`);
    }
    this.count++;
  }

  async close(): Promise<void> {
    if (this.format.name === 'json') await this.push(this.count === 0 ? '[]\n' : '\n]\n');
    this.stream.end();
    await this.written;
  }

  abort(): void {
    this.stream.destroy();
  }

  private async push(text: string): Promise<void> {
    if (this.failure) throw this.failure;
    if (!this.stream.write(text)) await once(this.stream, 'drain');
  }
}

@Injectable()
export class RejectedFiles {
  constructor(@Inject(FILE_STORAGE) private readonly storage: FileStorage) {}

  keyFor(input: {
    workspaceId: string;
    indexId: string;
    importId: string;
    format: UploadFormat;
  }): string {
    return `${this.folderFor(input.workspaceId, input.indexId)}${input.importId}${input.format.extension}`;
  }

  folderFor(workspaceId: string, indexId: string): string {
    return `rejected/${workspaceId}/${indexId}/`;
  }

  downloadName(uploadedFileName: string | null, key: string): string {
    const extension = key.slice(key.lastIndexOf('.'));
    const base = uploadedFileName ? uploadedFileName.replace(/\.[^.]+$/, '') : 'import';
    return `${base}-rejected${extension}`;
  }

  open(key: string, format: UploadFormat, columns: readonly string[]): RejectedFileWriter {
    return new RejectedFileWriter(this.storage, key, format, columns);
  }
}
