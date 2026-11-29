import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { AuthCard } from './AuthCard';
import { Routes } from '@/config/routes';
import { handleFormApiError } from '@/utils/api';
import { useSignUp } from '../api/signUp';
import { type SignUpFormValues, useSignUpSchema } from '../schemas/signUp';

const FIELDS = ['email', 'password'] as const;

export type SignUpFormProps = { onSignedUp: (email: string) => void };

export const SignUpForm = ({ onSignedUp }: SignUpFormProps) => {
  const { t } = useTranslation('accounts');
  const schema = useSignUpSchema();
  const form = useForm<SignUpFormValues>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useSignUp({
    onSuccess: ({ email }) => onSignedUp(email),
    mutationConfig: { onError: (error) => handleFormApiError(error, FIELDS, form.setError) },
  });

  return (
    <AuthCard>
      <Form.Root onSubmit={form.handleSubmit((values) => mutate(values))}>
        <AuthCard.Title>{t('title.sign-up')}</AuthCard.Title>
        <AuthCard.Description>{t('description.sign-up')}</AuthCard.Description>
        <Form.Fields>
          <Form.TextInput
            id="sign-up-email"
            type="email"
            autoComplete="email"
            label={t('forms.labels.email')}
            placeholder={t('forms.placeholders.email')}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <Form.TextInput
            id="sign-up-password"
            type="password"
            autoComplete="new-password"
            label={t('forms.labels.password')}
            error={form.formState.errors.password?.message}
            {...form.register('password', { onChange: () => void form.trigger('password') })}
          />
        </Form.Fields>
        <AuthCard.Actions>
          <Button type="submit" variant="primary" size="block" disabled={isPending}>
            {isPending ? t('actions.creating-account') : t('actions.create-account')}
          </Button>
        </AuthCard.Actions>
      </Form.Root>
      <AuthCard.Footer>
        <Trans t={t} i18nKey="alt.have-account" components={{ cta: <Link to={Routes.logIn} /> }} />
      </AuthCard.Footer>
    </AuthCard>
  );
};
