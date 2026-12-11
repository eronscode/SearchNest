import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildImport } from '@/test/builders';
import { renderRoutes } from '@/test/renderWithProviders';
import { ImportsTable } from './ImportsTable';

describe('ImportsTable', () => {
  it('shows files, jobs, progress and failures', () => {
    renderRoutes([
      {
        path: '/',
        element: (
          <ImportsTable
            workspaceId="ws_1"
            imports={[
              buildImport({ id: 'imp_1' }),
              buildImport({ id: 'imp_2', status: 'processing', progress: 0.3 }),
              buildImport({ id: 'imp_3', status: 'failed', failureReason: 'The file is empty' }),
              buildImport({
                id: 'imp_4',
                kind: 'delete_records',
                fileName: null,
                previousRecordCount: 2432,
              }),
              buildImport({
                id: 'imp_5',
                replace: true,
                createdCount: 5,
                updatedCount: 195,
                previousRecordCount: 197,
              }),
              buildImport({
                id: 'imp_6',
                kind: 'change_fields',
                fileName: null,
                updatedCount: 200,
                clearedValues: [{ field: 'price', count: 3 }],
                fieldChanges: [{ change: 'type', name: 'price', from: 'text', to: 'number' }],
              }),
              buildImport({
                id: 'imp_7',
                kind: 'change_fields',
                fileName: null,
                updatedCount: 0,
                fieldChanges: [{ change: 'add', name: 'fuel', type: 'category' }],
              }),
            ]}
          />
        ),
      },
    ]);

    expect(screen.getByText('+6 new, 2 updated')).toBeTruthy();
    expect(screen.getByText('Replaced 197 with 200')).toBeTruthy();
    expect(screen.getAllByText('Fields changed')).toHaveLength(2);
    expect(screen.getByText('200 updated, price: 3 cleared')).toBeTruthy();
    expect(screen.getByText('Added fuel')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: '2' })[0]!.getAttribute('href')).toBe(
      '/workspaces/ws_1/indexes/idx_1/imports/imp_1',
    );
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('The file is empty')).toBeTruthy();
    expect(screen.getByText('All records deleted').closest('a')).toBeNull();
    expect(screen.getByText('−2,432 deleted').className).toContain('text-danger');
  });
});
