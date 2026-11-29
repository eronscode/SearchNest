export type AppErrorKind =
  | 'bad_request'
  | 'validation'
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'gone';

export type FieldError = { pointer: string; detail: string };

export abstract class AppError extends Error {
  abstract readonly kind: AppErrorKind;
  abstract readonly code: string;
  readonly errors?: FieldError[];
}
