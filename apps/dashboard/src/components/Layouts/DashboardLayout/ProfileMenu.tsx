import { CaretUpDownIcon, CircleHalfIcon, SignOutIcon, UserIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { DropdownMenu } from '@/components/DropdownMenu';
import { Routes } from '@/config/routes';
import { useCurrentMember } from '@/hooks/useCurrentMember';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { useTheme } from '@/hooks/useTheme';
import { useLogOut } from '@/modules/accounts/api/logOut';
import { getInitials } from '@/utils/initials';
import type { ThemePreference } from '@/utils/theme';

const THEMES = ['light', 'dark', 'system'] as const satisfies readonly ThemePreference[];

const isThemePreference = (value: string): value is ThemePreference =>
  (THEMES as readonly string[]).includes(value);

export type ProfileMenuProps = { onNavigate?: () => void };

export const ProfileMenu = ({ onNavigate }: ProfileMenuProps) => {
  const { t: tc } = useTranslation('common');
  const member = useCurrentMember();
  const { id: workspaceId } = useCurrentWorkspace();
  const { preference, setPreference } = useTheme();
  const logOut = useLogOut();
  const name = [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex w-full items-center gap-2.5 rounded-control p-2 text-left hover:bg-surface-2 data-[state=open]:bg-surface-2">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold text-fg-2 ring-1 ring-line"
        >
          {getInitials(name)}
        </span>
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate font-medium">{name}</span>
          <span className="truncate text-xs text-fg-3">{member.email}</span>
        </span>
        <CaretUpDownIcon aria-hidden className="size-4 shrink-0 text-fg-3" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        side="top"
        align="start"
        className="w-[var(--radix-dropdown-menu-trigger-width)]"
      >
        <div className="mb-1 border-b border-line px-2 pt-1.5 pb-2 leading-snug">
          <span className="block truncate font-medium">{name}</span>
          <span className="block truncate text-xs text-fg-3">{member.email}</span>
        </div>
        <DropdownMenu.Item asChild>
          <Link
            to={generatePath(Routes.workspace.account, { workspaceId })}
            onClick={onNavigate}
            className="text-fg hover:no-underline"
          >
            <UserIcon aria-hidden />
            {tc('profile-menu.account')}
          </Link>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <div className="grid gap-2 px-2 py-1.5">
          <DropdownMenu.Label className="flex items-center gap-2 p-0 text-sm text-fg">
            <CircleHalfIcon aria-hidden className="size-4 text-fg-3" />
            {tc('theme.label')}
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            value={preference}
            onValueChange={(value) => {
              if (isThemePreference(value)) setPreference(value);
            }}
            className="flex gap-0.5 rounded-control border border-line bg-surface-2 p-0.5"
          >
            {THEMES.map((theme) => (
              <DropdownMenu.SegmentItem
                key={theme}
                value={theme}
                onSelect={(event) => event.preventDefault()}
              >
                {tc(`theme.${theme}`)}
              </DropdownMenu.SegmentItem>
            ))}
          </DropdownMenu.RadioGroup>
        </div>
        <DropdownMenu.Separator />
        <DropdownMenu.Item disabled={logOut.isPending} onSelect={() => logOut.mutate()}>
          <SignOutIcon aria-hidden />
          {tc('profile-menu.log-out')}
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};
