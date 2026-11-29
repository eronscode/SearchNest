import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { AuthCard } from './AuthCard';
import { Routes } from '@/config/routes';
import { getProblem, handleFormApiError } from '@/utils/api';
import { useLogIn } from '../api/logIn';
import { EMAIL_NOT_VERIFIED } from '../constants';
import { type LogInFormValues, useLogInSchema } from '../schemas/logIn';

const FIELDS = ['email', 'password'] as const;

export type LogInFormProps = { onEmailNotVerified: (email: string) => void };

export const LogInForm = ({ onEmailNotVerified }: LogInFormProps) => {
  const { t } = useTranslation('accounts');
  const schema = useLogInSchema();
  const form = useForm<LogInFormValues>({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useLogIn({
    mutationConfig: {
      onError: (error) => {
        if (getProblem(error)?.code === EMAIL_NOT_VERIFIED) {
          onEmailNotVerified(form.getValues('email'));
          return;
        }
        handleFormApiError(error, FIELDS, form.setError);
      },
    },
  });

  return (
    <AuthCard>
      <Form.Root onSubmit={form.handleSubmit((values) => mutate(values))}>
        <AuthCard.Title>{t('title.log-in')}</AuthCard.Title>
        <AuthCard.Description>{t('description.log-in')}</AuthCard.Description>
        <Form.Fields>
          <Form.TextInput
            id="log-in-email"
            type="email"
            autoComplete="email"
            label={t('forms.labels.email')}
            placeholder={t('forms.placeholders.email')}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <Form.TextInput
            id="log-in-password"
            type="password"
            autoComplete="current-password"
            label={t('forms.labels.password')}
            labelAside={<Link to={Routes.forgotPassword}>{t('actions.forgot-password')}</Link>}
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />
        </Form.Fields>
        <AuthCard.Actions>
          <Button type="submit" variant="primary" size="block" disabled={isPending}>
            {isPending ? t('actions.logging-in') : t('actions.log-in')}
          </Button>
        </AuthCard.Actions>
      </Form.Root>
      <AuthCard.Footer>
        <Trans t={t} i18nKey="alt.no-account" components={{ cta: <Link to={Routes.signUp} /> }} />
      </AuthCard.Footer>
    </AuthCard>
  );
};
