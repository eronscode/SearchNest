import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@searchnest/contracts';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

export const useResetPasswordSchema = () => {
  const { t } = useTranslation('validations');

  return z.object({
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, { error: t('password-length', { min: PASSWORD_MIN_LENGTH }) })
      .max(PASSWORD_MAX_LENGTH, { error: t('too-long', { max: PASSWORD_MAX_LENGTH }) }),
  });
};

export type ResetPasswordFormValues = z.infer<ReturnType<typeof useResetPasswordSchema>>;
