import type { ProblemDetails } from '@searchnest/contracts';
import { isAxiosError } from 'axios';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';
import { i18n } from '@/lib/i18n';

const isCancellation = (error: unknown) =>
  error instanceof Error && (error.name === 'CanceledError' || error.name === 'AbortError');

export const getProblem = (error: unknown): ProblemDetails | null => {
  if (!isAxiosError<ProblemDetails>(error)) return null;
  const data = error.response?.data;
  return data && typeof data === 'object' && 'code' in data ? data : null;
};

export const getApiErrorDescription = (error: unknown) => {
  const problem = getProblem(error);
  return problem && problem.status < 500 ? problem.detail : i18n.t('common:errors.generic');
};

export const handleApiError = (error: unknown) => {
  if (isCancellation(error)) return;
  toast.error(getApiErrorDescription(error));
};

export const applyFieldErrors = <Values extends FieldValues>(
  error: unknown,
  fields: readonly Path<Values>[],
  setError: UseFormSetError<Values>,
) => {
  const fieldErrors = getProblem(error)?.errors ?? [];
  const matched = fieldErrors.flatMap(({ pointer, detail }) => {
    const field = fields.find((name) => pointer === `#/${name}`);
    return field ? [{ field, detail }] : [];
  });
  matched.forEach(({ field, detail }) => setError(field, { type: 'server', message: detail }));
  return matched.length > 0;
};

export const handleFormApiError = <Values extends FieldValues>(
  error: unknown,
  fields: readonly Path<Values>[],
  setError: UseFormSetError<Values>,
) => {
  if (!applyFieldErrors(error, fields, setError)) handleApiError(error);
};
