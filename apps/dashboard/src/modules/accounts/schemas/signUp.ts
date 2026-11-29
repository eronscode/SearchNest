import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@searchnest/contracts';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useEmailSchema } from './email';

export const useSignUpSchema = () => {
  const { t } = useTranslation('validations');
  const email = useEmailSchema();

  return z.object({
    email,
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, { error: t('password-length', { min: PASSWORD_MIN_LENGTH }) })
      .max(PASSWORD_MAX_LENGTH, { error: t('too-long', { max: PASSWORD_MAX_LENGTH }) }),
  });
};

export type SignUpFormValues = z.infer<ReturnType<typeof useSignUpSchema>>;
