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

export class FieldTypeChangedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'field_type_changed';

  constructor(name: string) {
    super(`The field ${name} already exists with another type, and field types can't change yet`);
  }
}

export class IndexNotReadyError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'index_not_ready';

  constructor() {
    super('Import data into this index first');
  }
}

export class InvalidFieldsError extends AppError {
  readonly kind = 'validation';
  readonly code = 'validation_failed';

  constructor(override readonly errors: FieldError[]) {
    super('Some fields are invalid');
  }
}

export class FieldsChangedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'fields_changed';

  constructor() {
    super('Someone else changed the fields. Reload to see their changes');
  }
}
