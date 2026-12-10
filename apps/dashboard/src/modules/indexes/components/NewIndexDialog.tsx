import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Form } from '@/components/Form';
import { Routes } from '@/config/routes';
import { useCreateIndex } from '../api/createIndex';
import { type IndexNameFormValues, useIndexNameSchema } from '../schemas/indexName';
import { handleIndexNameError } from '../utils';

export type NewIndexDialogProps = {
  workspaceId: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const NewIndexDialog = ({ workspaceId, isOpen, onOpenChange }: NewIndexDialogProps) => {
  const { t } = useTranslation('indexes');
  const navigate = useNavigate();
  const schema = useIndexNameSchema();
  const form = useForm<IndexNameFormValues>({
    defaultValues: { name: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useCreateIndex({
    onSuccess: (index) => {
      onOpenChange(false);
      void navigate(generatePath(Routes.workspace.indexData, { workspaceId, indexId: index.id }));
    },
    mutationConfig: { onError: (error) => handleIndexNameError(error, form.setError) },
  });

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) form.reset();
        onOpenChange(open);
      }}
    >
      <Dialog.Content aria-describedby={undefined}>
        <Dialog.Title>{t('new-index.title')}</Dialog.Title>
        <Form.Root
          className="mt-5"
          onSubmit={form.handleSubmit((body) => mutate({ workspaceId, body }))}
        >
          <Form.TextInput
            id="new-index-name"
            autoComplete="off"
            label={t('new-index.name-label')}
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button>{t('actions.cancel')}</Button>
            </Dialog.Close>
            <Button type="submit" variant="primary" disabled={isPending}>
              {isPending ? t('actions.creating') : t('actions.create')}
            </Button>
          </Dialog.Footer>
        </Form.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
};
