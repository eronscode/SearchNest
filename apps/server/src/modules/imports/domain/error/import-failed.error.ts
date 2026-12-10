import { AppError } from '@/shared/errors/app-error.js';

const INDEX_CHANGED_CODES = new Set(['index_not_found', 'index_not_ready']);

export class ImportFailedError extends Error {
  static unexpected(): ImportFailedError {
    return new ImportFailedError('Something went wrong while importing. Try the import again');
  }

  static indexChanged(): ImportFailedError {
    return new ImportFailedError('The index was deleted or its fields were reset');
  }

  static from(error: unknown, lastAttempt: boolean): ImportFailedError | undefined {
    if (error instanceof ImportFailedError) return error;
    if (error instanceof AppError) {
      return INDEX_CHANGED_CODES.has(error.code)
        ? ImportFailedError.indexChanged()
        : new ImportFailedError(error.message);
    }
    return lastAttempt ? ImportFailedError.unexpected() : undefined;
  }
}
