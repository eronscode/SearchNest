import { AppError } from '@/shared/errors/app-error.js';

export class UnauthenticatedError extends AppError {
  readonly kind = 'unauthenticated';
  readonly code = 'unauthenticated';

  constructor() {
    super('Sign in to continue');
  }
}

export class WorkspaceNotFoundError extends AppError {
  readonly kind = 'not_found';
  readonly code = 'workspace_not_found';

  constructor() {
    super('Workspace not found');
  }
}

export class PermissionDeniedError extends AppError {
  readonly kind = 'forbidden';
  readonly code = 'permission_denied';

  constructor() {
    super('Your role does not allow this');
  }
}
