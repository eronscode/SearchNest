import type { UseFormSetError } from 'react-hook-form';
import { getProblem, handleFormApiError } from '@/utils/api';
import type { IndexNameFormValues } from './schemas/indexName';

export const handleIndexNameError = (
  error: unknown,
  setError: UseFormSetError<IndexNameFormValues>,
) => {
  const problem = getProblem(error);
  if (problem?.code === 'index_name_taken') {
    setError('name', { type: 'server', message: problem.detail });
    return;
  }
  handleFormApiError(error, ['name'], setError);
};
