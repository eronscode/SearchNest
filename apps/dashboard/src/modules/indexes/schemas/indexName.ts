import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { INDEX_NAME_MAX_LENGTH } from '../constants';

export const useIndexNameSchema = () => {
  const { t } = useTranslation('indexes');
  const { t: tv } = useTranslation('validations');

  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { error: t('new-index.required') })
      .max(INDEX_NAME_MAX_LENGTH, { error: tv('too-long', { max: INDEX_NAME_MAX_LENGTH }) }),
  });
};

export type IndexNameFormValues = z.infer<ReturnType<typeof useIndexNameSchema>>;
