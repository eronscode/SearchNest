import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { NAME_MAX_LENGTH } from '../constants';

export const useWorkspaceNameSchema = () => {
  const { t } = useTranslation('accounts');
  const { t: tv } = useTranslation('validations');

  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { error: t('forms.errors.workspace-name') })
      .max(NAME_MAX_LENGTH, { error: tv('too-long', { max: NAME_MAX_LENGTH }) }),
  });
};

export type WorkspaceNameFormValues = z.infer<ReturnType<typeof useWorkspaceNameSchema>>;
