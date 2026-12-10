import type { DetectedField } from '@searchnest/fields';

export type FileFormat = 'csv' | 'json';

export type Detection = {
  fields: DetectedField[];
  rowCount: number;
  rejectedRowCount: number;
  ignoredNames: string[];
};

export type DetectionErrorCode =
  | 'empty'
  | 'not-array'
  | 'invalid-json'
  | 'invalid-csv'
  | 'duplicate-column'
  | 'no-fields'
  | 'unreadable';

export class DetectionError extends Error {
  constructor(
    readonly code: DetectionErrorCode,
    readonly detail?: string,
  ) {
    super(code);
  }
}

export type DetectionRequest = { file: Blob; format: FileFormat };

export type DetectionMessage =
  | { type: 'progress'; share: number }
  | { type: 'done'; detection: Detection }
  | { type: 'failed'; code: DetectionErrorCode; detail?: string };

export const formatOf = (fileName: string): FileFormat | undefined => {
  const extension = fileName.toLowerCase().split('.').pop();
  return extension === 'csv' || extension === 'json' ? extension : undefined;
};
