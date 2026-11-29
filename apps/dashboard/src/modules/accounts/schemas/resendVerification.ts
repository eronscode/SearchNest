import { z } from 'zod';
import { useEmailSchema } from './email';

export const useResendVerificationSchema = () => {
  const email = useEmailSchema();
  return z.object({ email });
};

export type ResendVerificationFormValues = z.infer<ReturnType<typeof useResendVerificationSchema>>;
