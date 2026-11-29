import { InfoIcon } from '@phosphor-icons/react';
import { BuiltInRole } from '@searchnest/authorization';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Form } from '@/components/Form';
import type { Workspace } from '../types';

const INVITABLE_ROLES = [BuiltInRole.Admin, BuiltInRole.Editor, BuiltInRole.Viewer] as const;

type InvitableRole = (typeof INVITABLE_ROLES)[number];

const isInvitableRole = (value: string): value is InvitableRole =>
  (INVITABLE_ROLES as readonly string[]).includes(value);

export type InviteMemberDialogProps = {
  workspace: Workspace;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const InviteMemberDialog = ({
  workspace,
  isOpen,
  onOpenChange,
}: InviteMemberDialogProps) => {
  const { t } = useTranslation('accounts');
  const [role, setRole] = useState<InvitableRole>(BuiltInRole.Editor);
  const roleOptions = INVITABLE_ROLES.map((value) => ({
    value,
    label: t(`roles.${value}.label`),
  }));

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Content>
        <Dialog.Title>{t('members.invite.title')}</Dialog.Title>
        <Dialog.Description className="mt-1 text-[13px]">
          {t('members.invite.description', { workspace: workspace.name })}
        </Dialog.Description>
        <Form.Root onSubmit={(event) => event.preventDefault()} className="mt-5">
          <Form.Fields>
            <Form.TextInput
              id="invite-email"
              type="email"
              autoComplete="off"
              label={t('forms.labels.email')}
              placeholder={t('members.invite.email-placeholder')}
            />
            <Form.Select
              id="invite-role"
              label={t('forms.labels.role')}
              options={roleOptions}
              value={role}
              onChange={(event) => {
                if (isInvitableRole(event.target.value)) setRole(event.target.value);
              }}
              helperText={t(`roles.${role}.description`)}
            />
          </Form.Fields>
          <p className="mt-4 flex gap-2 rounded-control bg-surface-2 p-3 text-[13px] text-fg-2">
            <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-fg-3" />
            {t('members.invite.not-available')}
          </p>
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button>{t('members.actions.cancel')}</Button>
            </Dialog.Close>
            <Button type="submit" variant="primary" disabled>
              {t('members.actions.send-invite')}
            </Button>
          </Dialog.Footer>
        </Form.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
};
