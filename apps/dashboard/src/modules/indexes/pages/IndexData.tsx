import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { FirstImport } from '@/modules/imports/components/FirstImport';
import { ImportsPanel } from '@/modules/imports/components/ImportsPanel';
import { type DataView, DataSection } from '../components/DataSection';
import { FieldsPanel } from '../components/FieldsPanel';
import { IndexShell } from '../components/IndexShell';
import { RecordsPanel } from '../components/RecordsPanel';

export type IndexDataProps = { view: DataView };

export const IndexData = ({ view }: IndexDataProps) => {
  const workspace = useCurrentWorkspace();

  return (
    <IndexShell view={view}>
      {(index, imports) =>
        index.status === 'setting_up' ? (
          <FirstImport workspaceId={workspace.id} index={index} />
        ) : (
          <DataSection workspaceId={workspace.id} index={index} imports={imports.data ?? []}>
            {view === 'records' && <RecordsPanel workspaceId={workspace.id} index={index} />}
            {view === 'fields' && <FieldsPanel index={index} />}
            {view === 'imports' && <ImportsPanel workspaceId={workspace.id} imports={imports} />}
          </DataSection>
        )
      }
    </IndexShell>
  );
};

export const IndexRecords = () => <IndexData view="records" />;
export const IndexFields = () => <IndexData view="fields" />;
export const IndexImports = () => <IndexData view="imports" />;
