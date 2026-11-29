import { PASSWORD_MAX_LENGTH } from '@searchnest/contracts';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useEmailSchema } from './email';

export const useLogInSchema = () => {
  const { t } = useTranslation('validations');
  const email = useEmailSchema();

  return z.object({
    email,
    password: z
      .string()
      .min(1, { error: t('password-required') })
      .max(PASSWORD_MAX_LENGTH, { error: t('too-long', { max: PASSWORD_MAX_LENGTH }) }),
  });
};

export type LogInFormValues = z.infer<ReturnType<typeof useLogInSchema>>;
