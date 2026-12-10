import { AppError, type FieldError } from '@/shared/errors/app-error.js';

export class IndexNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'index_not_found';

  constructor() {
    super('This index does not exist');
  }
}

export class IndexNotReadyError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'index_not_ready';

  constructor() {
    super('Import data into this index first');
  }
}

export class InvalidUploadError extends AppError {
  readonly kind = 'validation';
  readonly code = 'validation_failed';

  constructor(override readonly errors: FieldError[]) {
    super('Some fields are invalid');
  }
}

export class UploadNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'upload_not_found';

  constructor() {
    super('This upload does not exist');
  }
}

export class UploadAlreadyUsedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'upload_already_used';

  constructor() {
    super('This file was already imported. Upload it again to import it again');
  }
}

export class UploadIncompleteError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'upload_incomplete';

  constructor() {
    super('The file has not finished uploading');
  }
}

export class ImportNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'import_not_found';

  constructor() {
    super('This import does not exist');
  }
}

export class RejectedFileUnavailableError extends AppError {
  readonly kind = 'gone';
  readonly code = 'rejected_file_unavailable';

  constructor() {
    super('This file is no longer available');
  }
}

export class IndexBusyError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'index_busy';

  constructor(message = 'Wait for the import to finish') {
    super(message);
  }
}
