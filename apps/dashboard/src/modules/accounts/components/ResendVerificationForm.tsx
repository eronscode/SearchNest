import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { AuthCard } from './AuthCard';
import { handleFormApiError } from '@/utils/api';
import { useSendVerificationEmail } from '../api/sendVerificationEmail';
import {
  type ResendVerificationFormValues,
  useResendVerificationSchema,
} from '../schemas/resendVerification';

const FIELDS = ['email'] as const;

export type ResendVerificationFormProps = { onSent: (email: string) => void };

export const ResendVerificationForm = ({ onSent }: ResendVerificationFormProps) => {
  const { t } = useTranslation('accounts');
  const schema = useResendVerificationSchema();
  const form = useForm<ResendVerificationFormValues>({
    defaultValues: { email: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useSendVerificationEmail({
    onSuccess: ({ email }) => onSent(email),
    mutationConfig: { onError: (error) => handleFormApiError(error, FIELDS, form.setError) },
  });

  return (
    <Form.Root onSubmit={form.handleSubmit((values) => mutate(values))}>
      <Form.TextInput
        id="resend-email"
        type="email"
        autoComplete="email"
        label={t('forms.labels.email')}
        placeholder={t('forms.placeholders.email')}
        error={form.formState.errors.email?.message}
        {...form.register('email')}
      />
      <AuthCard.Actions>
        <Button type="submit" variant="primary" size="block" disabled={isPending}>
          {isPending ? t('actions.sending-new-link') : t('actions.send-new-link')}
        </Button>
      </AuthCard.Actions>
    </Form.Root>
  );
};
