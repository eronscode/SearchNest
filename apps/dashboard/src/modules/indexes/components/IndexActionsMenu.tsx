import {
  ArrowCounterClockwiseIcon,
  DotsThreeIcon,
  EraserIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { AccessGuard } from '@/components/AccessGuard';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DropdownMenu } from '@/components/DropdownMenu';
import { Routes } from '@/config/routes';
import { useDeleteIndex } from '../api/deleteIndex';
import { type IndexJob, useQueueIndexJob } from '../api/queueIndexJob';
import type { SearchIndex } from '../types';
import { RenameIndexDialog } from './RenameIndexDialog';

type OpenDialog = 'rename' | IndexJob | 'delete-index' | null;

export type IndexActionsMenuProps = { workspaceId: string; index: SearchIndex };

export const IndexActionsMenu = ({ workspaceId, index }: IndexActionsMenuProps) => {
  const { t } = useTranslation('indexes');
  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const close = () => setOpenDialog(null);
  const queueJob = useQueueIndexJob({ onSuccess: close });
  const deleteIndex = useDeleteIndex({
    onSuccess: () => {
      toast.success(t('danger.delete-index.done', { index: index.name }));
      void navigate(generatePath(Routes.workspace.indexes, { workspaceId }));
    },
  });
  const isReady = index.status === 'ready';

  const jobDialog = (job: IndexJob) => (
    <ConfirmDialog
      title={t(`danger.${job}.title`, { index: index.name })}
      description={t(`danger.${job}.description`)}
      confirmLabel={t(`danger.${job}.confirm`)}
      pendingLabel={t('actions.deleting')}
      isPending={queueJob.isPending}
      isOpen={openDialog === job}
      onOpenChange={(isOpen) => setOpenDialog(isOpen ? job : null)}
      onConfirm={() =>
        queueJob.mutate(
          { workspaceId, indexId: index.id, job },
          { onSuccess: () => toast.success(t(`danger.${job}.done`)) },
        )
      }
    />
  );

  return (
    <AccessGuard permission={Permission.IndexesManage}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button aria-label={t('actions.more')} className="w-[34px] px-0">
            <DotsThreeIcon aria-hidden className="size-5" />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">
          <DropdownMenu.Item onSelect={() => setOpenDialog('rename')}>
            <PencilSimpleIcon aria-hidden />
            {t('actions.rename')}
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item disabled={!isReady} onSelect={() => setOpenDialog('delete-records')}>
            <EraserIcon aria-hidden />
            {t('actions.delete-records')}
          </DropdownMenu.Item>
          <DropdownMenu.Item disabled={!isReady} onSelect={() => setOpenDialog('start-over')}>
            <ArrowCounterClockwiseIcon aria-hidden />
            {t('actions.start-over')}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className="text-danger [&>svg]:text-danger"
            onSelect={() => setOpenDialog('delete-index')}
          >
            <TrashIcon aria-hidden />
            {t('actions.delete-index')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <RenameIndexDialog
        workspaceId={workspaceId}
        index={index}
        isOpen={openDialog === 'rename'}
        onOpenChange={(isOpen) => setOpenDialog(isOpen ? 'rename' : null)}
      />
      {jobDialog('delete-records')}
      {jobDialog('start-over')}
      <ConfirmDialog
        title={t('danger.delete-index.title', { index: index.name })}
        description={t('danger.delete-index.description')}
        confirmLabel={t('danger.delete-index.confirm')}
        pendingLabel={t('actions.deleting')}
        isPending={deleteIndex.isPending}
        isOpen={openDialog === 'delete-index'}
        onOpenChange={(isOpen) => setOpenDialog(isOpen ? 'delete-index' : null)}
        onConfirm={() => deleteIndex.mutate({ workspaceId, indexId: index.id })}
      />
    </AccessGuard>
  );
};
