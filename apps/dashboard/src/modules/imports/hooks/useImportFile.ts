import type { FieldDefinition } from '@searchnest/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { appQueryKeys } from '@/config/queryKeys';
import { createUpload } from '../api/createUpload';
import { startImport } from '../api/startImport';
import { uploadFile } from '../api/uploadFile';
import type { Import } from '../types';

export type ImportPhase = 'uploading' | 'starting';

export type ImportFileState =
  | { status: 'idle' }
  | { status: 'running'; phase: ImportPhase; share: number }
  | { status: 'failed'; phase: ImportPhase; error: unknown }
  | { status: 'done'; item: Import };

export type ImportFileInput = { file: File; fields?: FieldDefinition[]; replace?: boolean };

type Uploaded = { file: File; uploadId: string };

export const useImportFile = (workspaceId: string, indexId: string) => {
  const queryClient = useQueryClient();
  const [state, setState] = useState<ImportFileState>({ status: 'idle' });
  const uploaded = useRef<Uploaded | null>(null);
  const isBusy = useRef(false);

  const reset = () => {
    uploaded.current = null;
    setState({ status: 'idle' });
  };

  const run = async ({ file, fields, replace = false }: ImportFileInput) => {
    if (isBusy.current) return undefined;
    isBusy.current = true;
    let phase: ImportPhase = 'uploading';
    try {
      if (uploaded.current?.file !== file) {
        setState({ status: 'running', phase, share: 0 });
        const target = await createUpload(workspaceId, indexId, {
          fileName: file.name,
          sizeBytes: file.size,
        });
        await uploadFile(target, file, (share) =>
          setState({ status: 'running', phase: 'uploading', share }),
        );
        uploaded.current = { file, uploadId: target.uploadId };
      }
      phase = 'starting';
      setState({ status: 'running', phase, share: 1 });
      const item = await startImport(workspaceId, indexId, {
        uploadId: uploaded.current.uploadId,
        replace,
        fields,
      });
      uploaded.current = null;
      setState({ status: 'done', item });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: appQueryKeys.indexes.all(workspaceId) }),
        queryClient.invalidateQueries({ queryKey: appQueryKeys.imports.all(workspaceId) }),
      ]);
      return item;
    } catch (error) {
      setState({ status: 'failed', phase, error });
      return undefined;
    } finally {
      isBusy.current = false;
    }
  };

  return { state, run, reset, isRunning: state.status === 'running' };
};
