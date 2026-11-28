export type ProblemFieldError = { pointer: string; detail: string };

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  errorId: string;
  errors?: ProblemFieldError[];
};
