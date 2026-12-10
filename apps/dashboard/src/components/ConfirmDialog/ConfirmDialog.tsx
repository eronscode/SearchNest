import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';

export type ConfirmDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  isPending: boolean;
  confirmVariant?: 'danger' | 'primary';
  children?: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: () => void;
};

export const ConfirmDialog = ({
  title,
  description,
  confirmLabel,
  pendingLabel,
  isPending,
  confirmVariant = 'danger',
  children,
  isOpen,
  onOpenChange,
  onConfirm,
}: ConfirmDialogProps) => {
  const { t: tc } = useTranslation('common');

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Content role="alertdialog">
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description className="mt-2 text-[13px]">{description}</Dialog.Description>
        {children}
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button disabled={isPending}>{tc('actions.cancel')}</Button>
          </Dialog.Close>
          <Button variant={confirmVariant} disabled={isPending} onClick={onConfirm}>
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};
