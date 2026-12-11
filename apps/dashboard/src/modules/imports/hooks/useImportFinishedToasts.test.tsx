import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildImport } from '@/test/builders';
import type { Import } from '../types';
import { useImportFinishedToasts } from './useImportFinishedToasts';

vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>;

const finish = (finished: Import) => {
  const view = renderHook(({ imports }) => useImportFinishedToasts('ws_1', imports), {
    wrapper,
    initialProps: { imports: [buildImport({ status: 'processing' })] },
  });
  view.rerender({ imports: [finished] });
};

describe('useImportFinishedToasts', () => {
  beforeEach(() => vi.mocked(toast.success).mockClear());

  it('offers the rejected records when rows were rejected', () => {
    finish(buildImport({ status: 'succeeded', createdCount: 197, rejectedCount: 3 }));

    const [title, options] = vi.mocked(toast.success).mock.calls[0]!;
    expect(title).toBe('cars.csv imported');
    expect(options?.action).toMatchObject({ label: 'View rejected records' });
  });

  it('says the fields changed, with the records updated and the values cleared', () => {
    finish(
      buildImport({
        kind: 'change_fields',
        fileName: null,
        status: 'succeeded',
        updatedCount: 200,
        clearedValues: [{ field: 'price', count: 3 }],
        fieldChanges: [{ change: 'type', name: 'price', from: 'text', to: 'number' }],
      }),
    );

    expect(vi.mocked(toast.success)).toHaveBeenCalledWith('Fields changed', {
      description: '200 updated, price: 3 cleared',
    });
  });

  it('has no button when nothing was rejected', () => {
    finish(buildImport({ status: 'succeeded', createdCount: 197, rejectedCount: 0 }));

    expect(vi.mocked(toast.success).mock.calls[0]![1]?.action).toBeUndefined();
  });
});
