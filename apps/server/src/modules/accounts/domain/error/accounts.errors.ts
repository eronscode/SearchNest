import { AppError } from '@/shared/errors/app-error.js';

export class InvalidCredentialsError extends AppError {
  readonly kind = 'unauthenticated';
  readonly code = 'invalid_credentials';

  constructor() {
    super('Email or password is incorrect');
  }
}

export class EmailNotVerifiedError extends AppError {
  readonly kind = 'forbidden';
  readonly code = 'email_not_verified';

  constructor() {
    super('Verify your email before logging in. We sent you a new link.');
  }
}

export class InvalidTokenError extends AppError {
  readonly kind = 'bad_request';
  readonly code = 'invalid_token';

  constructor() {
    super('This link is invalid or has expired');
  }
}

export class InvalidSessionError extends AppError {
  readonly kind = 'unauthenticated';
  readonly code = 'invalid_session';

  constructor() {
    super('Your session has ended. Log in again');
  }
}

export class WorkspaceLimitReachedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'workspace_limit_reached';

  constructor() {
    super('You can create one workspace');
  }
}

export class EmailAlreadyRegisteredError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'email_already_registered';

  constructor() {
    super('This email already has an account');
  }
}
