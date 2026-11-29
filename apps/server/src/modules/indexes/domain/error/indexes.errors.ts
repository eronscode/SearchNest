import { AppError, type FieldError } from '@/shared/errors/app-error.js';

export class IndexNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'index_not_found';

  constructor() {
    super('This index does not exist');
  }
}

export class IndexNameTakenError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'index_name_taken';

  constructor() {
    super('An index with this name already exists');
  }
}

export class FieldsAlreadyConfirmedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'fields_already_confirmed';

  constructor() {
    super('The fields of this index are already confirmed');
  }
}

export class IndexNotReadyError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'index_not_ready';

  constructor() {
    super('Confirm the fields of this index first');
  }
}

export class InvalidFieldsError extends AppError {
  readonly kind = 'validation';
  readonly code = 'validation_failed';

  constructor(override readonly errors: FieldError[]) {
    super('Some fields are invalid');
  }
}
