import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { NAME_MAX_LENGTH } from '../constants';

type OnboardingSchemaArgs = { isAskingName: boolean; isAskingWorkspace: boolean };

export const useOnboardingSchema = ({ isAskingName, isAskingWorkspace }: OnboardingSchemaArgs) => {
  const { t } = useTranslation('accounts');
  const { t: tv } = useTranslation('validations');

  const requiredName = (message: string) =>
    z
      .string()
      .trim()
      .min(1, { error: message })
      .max(NAME_MAX_LENGTH, { error: tv('too-long', { max: NAME_MAX_LENGTH }) });

  return z.object({
    firstName: isAskingName ? requiredName(t('forms.errors.first-name')) : z.string(),
    lastName: isAskingName ? requiredName(t('forms.errors.last-name')) : z.string(),
    workspaceName: isAskingWorkspace ? requiredName(t('forms.errors.workspace-name')) : z.string(),
  });
};

export type OnboardingFormValues = z.infer<ReturnType<typeof useOnboardingSchema>>;
