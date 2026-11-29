import { Permission } from '@searchnest/authorization';
import { useTranslation } from 'react-i18next';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';
import { Panel } from '@/components/Panel';
import { useCurrentMember } from '@/hooks/useCurrentMember';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { usePermissions } from '@/hooks/usePermissions';
import { WorkspaceMembers } from '../components/WorkspaceMembers';
import { WorkspaceNameForm } from '../components/WorkspaceNameForm';

export const WorkspaceSettings = () => {
  const { t } = useTranslation('accounts');
  const member = useCurrentMember();
  const workspace = useCurrentWorkspace();
  const { can } = usePermissions();

  return (
    <>
      <PageMeta title={t('settings.title')} />
      <PageLayout>
        <PageLayout.Header
          title={t('settings.title')}
          description={t('settings.description', { workspace: workspace.name })}
        />
        <PageLayout.Body>
          <Panel>
            <Panel.Header title={t('settings.workspace.title')} />
            <Panel.Body>
              <WorkspaceNameForm
                key={workspace.id}
                workspace={workspace}
                canRename={can(Permission.WorkspaceUpdate)}
              />
            </Panel.Body>
          </Panel>
          <WorkspaceMembers member={member} workspace={workspace} />
        </PageLayout.Body>
      </PageLayout>
    </>
  );
};
