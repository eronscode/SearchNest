import { Permission } from '@searchnest/authorization';
import { UserPlusIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Panel } from '@/components/Panel';
import { usePermissions } from '@/hooks/usePermissions';
import { getInitials } from '@/utils/initials';
import type { Member, Workspace } from '../types';
import { InviteMemberDialog } from './InviteMemberDialog';

export type WorkspaceMembersProps = { member: Member; workspace: Workspace };

export const WorkspaceMembers = ({ member, workspace }: WorkspaceMembersProps) => {
  const { t, i18n } = useTranslation('accounts');
  const { can } = usePermissions();
  const [isInviting, setIsInviting] = useState(false);
  const name = [member.firstName, member.lastName].filter(Boolean).join(' ');
  const joined = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(
    new Date(workspace.joinedAt),
  );

  return (
    <Panel>
      <Panel.Header
        title={t('members.title')}
        description={t('members.description')}
        actions={
          can(Permission.MembersInvite) && (
            <Button variant="primary" onClick={() => setIsInviting(true)}>
              <UserPlusIcon aria-hidden />
              {t('members.actions.invite')}
            </Button>
          )
        }
      />
      <ul>
        <li className="flex items-center gap-3.5 border-t border-line px-[18px] py-3">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold text-fg-2 ring-1 ring-line"
          >
            {getInitials(name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-medium">
              <span className="truncate">{name}</span>
              <span className="rounded-full border border-line bg-surface-2 px-1.5 text-[11px] font-medium text-fg-2">
                {t('members.you')}
              </span>
            </p>
            <p className="truncate text-xs text-fg-3">{member.email}</p>
            <p className="text-xs text-fg-3 sm:hidden">{t('members.joined', { date: joined })}</p>
          </div>
          <span className="hidden text-[13px] text-fg-2 sm:block">
            {t('members.joined', { date: joined })}
          </span>
          <span className="shrink-0 text-right text-[13px] text-fg-2 sm:w-20">
            {t(`roles.${workspace.role}.label`, { defaultValue: workspace.role })}
          </span>
        </li>
      </ul>
      <InviteMemberDialog workspace={workspace} isOpen={isInviting} onOpenChange={setIsInviting} />
    </Panel>
  );
};
