import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { AuthCard } from './AuthCard';
import { handleFormApiError } from '@/utils/api';
import { useCreateWorkspace } from '../api/createWorkspace';
import { useUpdateCurrentMember } from '../api/updateCurrentMember';
import { type OnboardingFormValues, useOnboardingSchema } from '../schemas/onboarding';
import type { Member } from '../types';

const NAME_FIELDS = ['firstName', 'lastName'] as const;
const SKIP_DEFAULT_ERROR_TOAST = { onError: () => undefined };

export type OnboardingFormProps = { member: Member };

export const OnboardingForm = ({ member }: OnboardingFormProps) => {
  const { t } = useTranslation('accounts');
  const [{ isAskingName, isAskingWorkspace }] = useState(() => ({
    isAskingName: !member.firstName || !member.lastName,
    isAskingWorkspace: member.workspaces.length === 0,
  }));
  const schema = useOnboardingSchema({ isAskingName, isAskingWorkspace });
  const form = useForm<OnboardingFormValues>({
    defaultValues: {
      firstName: member.firstName ?? '',
      lastName: member.lastName ?? '',
      workspaceName: '',
    },
    resolver: zodResolver(schema),
  });
  const updateCurrentMember = useUpdateCurrentMember({ mutationConfig: SKIP_DEFAULT_ERROR_TOAST });
  const createWorkspace = useCreateWorkspace({ mutationConfig: SKIP_DEFAULT_ERROR_TOAST });
  const isPending = updateCurrentMember.isPending || createWorkspace.isPending;

  const onSubmit = async ({ firstName, lastName, workspaceName }: OnboardingFormValues) => {
    try {
      if (isAskingName) await updateCurrentMember.mutateAsync({ firstName, lastName });
      if (isAskingWorkspace) await createWorkspace.mutateAsync({ name: workspaceName });
    } catch (error) {
      handleFormApiError(error, NAME_FIELDS, form.setError);
    }
  };

  return (
    <AuthCard>
      <Form.Root onSubmit={form.handleSubmit(onSubmit)}>
        <AuthCard.Title>{t('title.onboarding')}</AuthCard.Title>
        <AuthCard.Description>{t('description.onboarding')}</AuthCard.Description>
        <Form.Fields>
          {isAskingName && (
            <div className="grid grid-cols-2 gap-3">
              <Form.TextInput
                id="onboarding-first-name"
                autoComplete="given-name"
                autoFocus
                label={t('forms.labels.first-name')}
                placeholder={t('forms.placeholders.first-name')}
                error={form.formState.errors.firstName?.message}
                {...form.register('firstName')}
              />
              <Form.TextInput
                id="onboarding-last-name"
                autoComplete="family-name"
                label={t('forms.labels.last-name')}
                placeholder={t('forms.placeholders.last-name')}
                error={form.formState.errors.lastName?.message}
                {...form.register('lastName')}
              />
            </div>
          )}
          {isAskingWorkspace && (
            <Form.TextInput
              id="onboarding-workspace-name"
              autoComplete="organization"
              autoFocus={!isAskingName}
              label={t('forms.labels.workspace-name')}
              placeholder={t('forms.placeholders.workspace-name')}
              helperText={t('forms.help.workspace-name')}
              error={form.formState.errors.workspaceName?.message}
              {...form.register('workspaceName')}
            />
          )}
        </Form.Fields>
        <AuthCard.Actions>
          <Button type="submit" variant="primary" size="block" disabled={isPending}>
            {isPending ? t('actions.saving') : t('actions.continue')}
          </Button>
        </AuthCard.Actions>
      </Form.Root>
    </AuthCard>
  );
};
