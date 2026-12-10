import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildImport } from '@/test/builders';
import { useImportFile } from './useImportFile';

const mocks = vi.hoisted(() => ({
  createUpload: vi.fn(),
  uploadFile: vi.fn(),
  startImport: vi.fn(),
}));

vi.mock('../api/createUpload', () => ({ createUpload: mocks.createUpload }));
vi.mock('../api/uploadFile', () => ({ uploadFile: mocks.uploadFile }));
vi.mock('../api/startImport', () => ({ startImport: mocks.startImport }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

const file = new File(['[]'], 'cars.json');
const fields = [{ name: 'id', type: 'text' as const, isPrimaryKey: true }];

beforeEach(() => {
  mocks.createUpload.mockReset().mockResolvedValue({ uploadId: 'up_1' });
  mocks.uploadFile.mockReset().mockResolvedValue(undefined);
  mocks.startImport.mockReset();
});

describe('useImportFile', () => {
  it('sends the fields with the import and reuses the upload when starting again', async () => {
    mocks.startImport.mockRejectedValueOnce(new Error('offline')).mockResolvedValue(buildImport());
    const { result } = renderHook(() => useImportFile('ws_1', 'idx_1'), { wrapper });

    await act(() => result.current.run({ file, fields }));
    expect(result.current.state).toMatchObject({ status: 'failed', phase: 'starting' });

    await act(() => result.current.run({ file, fields }));
    expect(result.current.state.status).toBe('done');
    expect(mocks.createUpload).toHaveBeenCalledTimes(1);
    expect(mocks.startImport).toHaveBeenLastCalledWith('ws_1', 'idx_1', {
      uploadId: 'up_1',
      replace: false,
      fields,
    });
  });

  it('forgets the failure and the upload when reset', async () => {
    mocks.startImport.mockRejectedValueOnce(new Error('offline')).mockResolvedValue(buildImport());
    const { result } = renderHook(() => useImportFile('ws_1', 'idx_1'), { wrapper });

    await act(() => result.current.run({ file }));
    act(() => result.current.reset());
    expect(result.current.state.status).toBe('idle');

    await act(() => result.current.run({ file }));
    expect(mocks.createUpload).toHaveBeenCalledTimes(2);
  });

  it('starts only one import when run twice at once', async () => {
    mocks.startImport.mockResolvedValue(buildImport());
    const { result } = renderHook(() => useImportFile('ws_1', 'idx_1'), { wrapper });

    await act(() => Promise.all([result.current.run({ file }), result.current.run({ file })]));
    expect(mocks.startImport).toHaveBeenCalledTimes(1);
  });
});
