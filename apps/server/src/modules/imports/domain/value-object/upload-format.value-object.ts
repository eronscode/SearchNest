export type UploadFormatName = 'csv' | 'json';

const CONTENT_TYPES: Record<UploadFormatName, string> = {
  csv: 'text/csv',
  json: 'application/json',
};

export class UploadFormat {
  private constructor(readonly name: UploadFormatName) {}

  static fromFileName(fileName: string): UploadFormat | undefined {
    const extension = fileName.toLowerCase().split('.').pop();
    return extension === 'csv' || extension === 'json' ? new UploadFormat(extension) : undefined;
  }

  static restore(name: string): UploadFormat {
    if (name !== 'csv' && name !== 'json') throw new Error(`Unknown upload format ${name}`);
    return new UploadFormat(name);
  }

  get contentType(): string {
    return CONTENT_TYPES[this.name];
  }

  get extension(): string {
    return `.${this.name}`;
  }
}
