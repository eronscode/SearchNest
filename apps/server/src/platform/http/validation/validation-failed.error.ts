import { AppError, type FieldError } from '@/shared/errors/app-error.js';

export class ValidationFailedError extends AppError {
  readonly kind = 'validation';
  readonly code = 'validation_failed';

  constructor(override readonly errors: FieldError[]) {
    super('Some fields are invalid');
  }
}
