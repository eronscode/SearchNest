import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { handleFormApiError } from '@/utils/api';
import { useUpdateWorkspace } from '../api/updateWorkspace';
import { useWorkspaceNameSchema, type WorkspaceNameFormValues } from '../schemas/workspace';
import type { Workspace } from '../types';

const FIELDS = ['name'] as const;

export type WorkspaceNameFormProps = { workspace: Workspace; canRename: boolean };

export const WorkspaceNameForm = ({ workspace, canRename }: WorkspaceNameFormProps) => {
  const { t } = useTranslation('accounts');
  const schema = useWorkspaceNameSchema();
  const form = useForm<WorkspaceNameFormValues>({
    values: { name: workspace.name },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useUpdateWorkspace({
    onSuccess: () => toast.success(t('settings.alerts.renamed')),
    mutationConfig: { onError: (error) => handleFormApiError(error, FIELDS, form.setError) },
  });
  const { errors, isDirty } = form.formState;

  return (
    <Form.Root
      onSubmit={form.handleSubmit((body) => mutate({ workspaceId: workspace.id, body }))}
      className="max-w-[460px]"
    >
      <div className="flex items-start gap-2">
        <Form.TextInput
          id="settings-workspace-name"
          autoComplete="off"
          label={t('forms.labels.workspace-name')}
          helperText={canRename ? t('settings.name-help') : t('settings.name-read-only')}
          error={errors.name?.message}
          readOnly={!canRename}
          wrapperClassName="flex-1"
          {...form.register('name')}
        />
        {canRename && (
          <Button type="submit" className="mt-[23px] h-9" disabled={!isDirty || isPending}>
            {isPending ? t('actions.saving') : t('actions.save')}
          </Button>
        )}
      </div>
    </Form.Root>
  );
};
