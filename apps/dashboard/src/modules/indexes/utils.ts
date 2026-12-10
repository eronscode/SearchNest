import type { FieldChange } from '@searchnest/contracts';
import { fieldNameProblem } from '@searchnest/fields';
import type { UseFormSetError } from 'react-hook-form';
import { i18n } from '@/lib/i18n';
import { getProblem, handleFormApiError } from '@/utils/api';
import type { IndexNameFormValues } from './schemas/indexName';
import type { IndexField } from './types';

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

export const fieldChanges = (
  current: readonly IndexField[],
  draft: readonly IndexField[],
): FieldChange[] => {
  const byName = new Map(draft.map((field) => [field.name.trim().toLowerCase(), field]));
  const known = new Set(current.map((field) => field.name.toLowerCase()));
  const changes: FieldChange[] = [];
  for (const field of current) {
    const next = byName.get(field.name.toLowerCase());
    if (!next) changes.push({ change: 'delete', name: field.name, type: field.type });
    else if (next.type !== field.type) {
      changes.push({ change: 'type', name: field.name, from: field.type, to: next.type });
    }
  }
  for (const field of draft) {
    const name = field.name.trim();
    if (name && !known.has(name.toLowerCase())) {
      changes.push({ change: 'add', name, type: field.type });
    }
  }
  return changes;
};

export type DraftField = IndexField & { key: string; isNew?: boolean };

export const toDraft = (fields: readonly IndexField[]): DraftField[] =>
  fields.map((field) => ({ ...field, key: field.name }));

export const draftProblems = (draft: readonly DraftField[]): Map<string, string> => {
  const problems = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const field of draft) {
    const key = field.name.trim().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (const field of draft) {
    const name = field.name.trim();
    const problem = fieldNameProblem(name);
    if (problem) problems.set(field.key, problem);
    else if ((counts.get(name.toLowerCase()) ?? 0) > 1) {
      problems.set(field.key, i18n.t('indexes:fields.name-taken'));
    }
  }
  return problems;
};
