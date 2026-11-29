import { z } from 'zod';
import { useEmailSchema } from './email';

export const useForgotPasswordSchema = () => {
  const email = useEmailSchema();
  return z.object({ email });
};

export type ForgotPasswordFormValues = z.infer<ReturnType<typeof useForgotPasswordSchema>>;
