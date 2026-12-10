import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Form } from '@/components/Form';
import { useRenameIndex } from '../api/renameIndex';
import { type IndexNameFormValues, useIndexNameSchema } from '../schemas/indexName';
import type { SearchIndex } from '../types';
import { handleIndexNameError } from '../utils';

export type RenameIndexDialogProps = {
  workspaceId: string;
  index: SearchIndex;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const RenameIndexDialog = ({
  workspaceId,
  index,
  isOpen,
  onOpenChange,
}: RenameIndexDialogProps) => {
  const { t } = useTranslation('indexes');
  const schema = useIndexNameSchema();
  const form = useForm<IndexNameFormValues>({
    values: { name: index.name },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useRenameIndex({
    onSuccess: () => {
      toast.success(t('rename.renamed'));
      onOpenChange(false);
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
        <Dialog.Title>{t('rename.title')}</Dialog.Title>
        <Form.Root
          className="mt-5"
          onSubmit={form.handleSubmit((body) => mutate({ workspaceId, indexId: index.id, body }))}
        >
          <Form.TextInput
            id="rename-index-name"
            autoComplete="off"
            label={t('new-index.name-label')}
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button>{t('actions.cancel')}</Button>
            </Dialog.Close>
            <Button type="submit" variant="primary" disabled={!form.formState.isDirty || isPending}>
              {isPending ? t('actions.saving') : t('actions.save')}
            </Button>
          </Dialog.Footer>
        </Form.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
};
