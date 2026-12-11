import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { generatePath, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Routes } from '@/config/routes';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { buildImport, buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { IndexFields, IndexImports, IndexRecords } from './IndexData';

const index = vi.hoisted(() => ({
  data: undefined as unknown,
  isPending: false,
  isError: false,
  refetch: () => undefined,
}));
const imports = vi.hoisted(() => ({
  data: [] as unknown[],
  isPending: false,
  isError: false,
  isSuccess: true,
  refetch: () => undefined,
}));

vi.mock('../api/getIndex', () => ({ useGetIndex: () => index }));
vi.mock('@/modules/imports/api/getImports', () => ({ useGetImports: () => imports }));
vi.mock('../api/getRecords', () => ({
  useGetRecords: () => ({ data: { records: [], total: 0, next: null }, isError: false }),
}));

const render = (path: string = Routes.workspace.indexData) =>
  renderRoutes(
    [
      {
        element: (
          <CurrentWorkspaceProvider workspace={buildWorkspace()}>
            <Outlet />
          </CurrentWorkspaceProvider>
        ),
        children: [
          { path: Routes.workspace.indexData, element: <IndexRecords /> },
          { path: Routes.workspace.indexFields, element: <IndexFields /> },
          { path: Routes.workspace.indexImports, element: <IndexImports /> },
        ],
      },
    ],
    { path: generatePath(path, { workspaceId: 'ws_1', indexId: 'idx_1' }) },
  );

const importStep = () =>
  within(screen.getByRole('region', { name: 'Finish setting up' }))
    .getByText('Import data')
    .closest('li');

beforeEach(() => {
  imports.data = [];
  index.isPending = false;
});

describe('IndexData', () => {
  it('draws the page frame while the index loads', () => {
    index.data = undefined;
    index.isPending = true;
    render();

    expect(screen.getByLabelText('Loading the Index').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('link', { name: 'Indexes' })).toBeTruthy();
    expect(screen.queryByText('Finish setting up')).toBeNull();
    expect(screen.getByRole('link', { name: 'Data' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Fields' }).getAttribute('href')).toBe(
      '/workspaces/ws_1/indexes/idx_1/data/fields',
    );
  });

  it('asks for a file while the index is setting up', () => {
    index.data = buildIndex({ status: 'setting_up', recordCount: 0, fields: [] });
    render();

    expect(screen.getByText('Add your data')).toBeTruthy();
    expect(importStep()?.getAttribute('aria-current')).toBe('step');
  });

  it('opens on the records, with Import data and a switch to fields and imports', async () => {
    const user = userEvent.setup();
    index.data = buildIndex();
    imports.data = [buildImport()];
    render();

    screen.getByRole('heading', { name: 'Records' });
    screen.getByRole('button', { name: 'Import data' });
    expect(screen.getByText('1 of 3 done')).toBeTruthy();

    await user.click(screen.getByRole('link', { name: 'Fields' }));
    screen.getByText('2 fields. id is the primary key.');

    await user.click(screen.getByRole('link', { name: 'Imports' }));
    screen.getByText('cars.csv');
  });

  it('shows a running import above the records and keeps the import step done', () => {
    index.data = buildIndex();
    imports.data = [buildImport({ status: 'processing', progress: 0.45 })];
    render();

    expect(screen.getByText('1 of 3 done')).toBeTruthy();

    expect(screen.getByText('Importing cars.csv, 45%')).toBeTruthy();
    expect(screen.getAllByRole('progressbar')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /View import/ })).toBeNull();
  });

  it('makes importing the next step again once every record is deleted', () => {
    index.data = buildIndex({ recordCount: 0 });
    imports.data = [
      buildImport({ kind: 'delete_records', fileName: null, previousRecordCount: 5 }),
    ];
    render(Routes.workspace.indexImports);

    expect(importStep()?.getAttribute('aria-current')).toBe('step');
    expect(screen.getByText('0 of 3 done')).toBeTruthy();
  });

  it('says an import is queued until it starts, then importing', () => {
    index.data = buildIndex({ recordCount: 0 });
    imports.data = [buildImport({ status: 'queued' })];
    const { unmount } = render();
    expect(importStep()?.textContent).toContain('Queued');
    unmount();

    imports.data = [buildImport({ status: 'processing', progress: 0.4 })];
    render();
    expect(importStep()?.textContent).toContain('Importing');
  });
});
