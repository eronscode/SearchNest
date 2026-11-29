import { type ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { Spinner } from '@/components/Spinner';
import { AuthContext, type AuthState } from '@/context/auth.context';
import { useGetCurrentMember } from '@/modules/accounts/api/getCurrentMember';
import { useRestoreSession } from '@/modules/accounts/api/restoreSession';
import type { Member } from '@/modules/accounts/types';

const toAuthState = (member: Member | null): AuthState => {
  if (!member) return { status: 'signed-out' };
  const workspace = member.workspaces[0];
  if (!member.firstName || !member.lastName || !workspace) return { status: 'onboarding', member };
  return { status: 'signed-in', member, workspace };
};

export type AuthProviderProps = { children: ReactNode };

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const { t: tc } = useTranslation('common');
  const session = useRestoreSession();
  const hasSession = Boolean(session.data);
  const currentMember = useGetCurrentMember({ isEnabled: hasSession });
  const member = hasSession ? (currentMember.data ?? null) : null;
  const auth = useMemo(() => toAuthState(member), [member]);

  if (session.isPending || (hasSession && currentMember.isPending)) {
    return <Spinner isFullscreen />;
  }

  if (hasSession && currentMember.isError) {
    return (
      <ErrorDisplay
        title={tc('errors.session-title')}
        description={tc('errors.session-description')}
        action={
          <Button className="mt-2" onClick={() => void currentMember.refetch()}>
            {tc('actions.try-again')}
          </Button>
        }
      />
    );
  }

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};
