import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { NAME_MAX_LENGTH } from '../constants';

export const useProfileSchema = () => {
  const { t } = useTranslation('accounts');
  const { t: tv } = useTranslation('validations');

  const name = (message: string) =>
    z
      .string()
      .trim()
      .min(1, { error: message })
      .max(NAME_MAX_LENGTH, { error: tv('too-long', { max: NAME_MAX_LENGTH }) });

  return z.object({
    firstName: name(t('forms.errors.first-name')),
    lastName: name(t('forms.errors.last-name')),
  });
};

export type ProfileFormValues = z.infer<ReturnType<typeof useProfileSchema>>;
