import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { handleFormApiError } from '@/utils/api';
import { useUpdateCurrentMember } from '../api/updateCurrentMember';
import { type ProfileFormValues, useProfileSchema } from '../schemas/profile';
import type { Member } from '../types';

const FIELDS = ['firstName', 'lastName'] as const;

export type ProfileFormProps = { member: Member };

export const ProfileForm = ({ member }: ProfileFormProps) => {
  const { t } = useTranslation('accounts');
  const schema = useProfileSchema();
  const form = useForm<ProfileFormValues>({
    values: { firstName: member.firstName ?? '', lastName: member.lastName ?? '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useUpdateCurrentMember({
    onSuccess: () => toast.success(t('account.alerts.saved')),
    mutationConfig: { onError: (error) => handleFormApiError(error, FIELDS, form.setError) },
  });
  const { errors, isDirty } = form.formState;

  return (
    <Form.Root onSubmit={form.handleSubmit((values) => mutate(values))} className="max-w-[460px]">
      <Form.Fields>
        <div className="grid gap-3 sm:grid-cols-2">
          <Form.TextInput
            id="account-first-name"
            autoComplete="given-name"
            label={t('forms.labels.first-name')}
            error={errors.firstName?.message}
            {...form.register('firstName')}
          />
          <Form.TextInput
            id="account-last-name"
            autoComplete="family-name"
            label={t('forms.labels.last-name')}
            error={errors.lastName?.message}
            {...form.register('lastName')}
          />
        </div>
        <Form.TextInput
          id="account-email"
          type="email"
          label={t('forms.labels.email')}
          value={member.email}
          readOnly
          className="bg-surface-2 text-fg-2"
        />
      </Form.Fields>
      <Button type="submit" className="mt-[18px]" disabled={!isDirty || isPending}>
        {isPending ? t('actions.saving') : t('actions.save')}
      </Button>
    </Form.Root>
  );
};
