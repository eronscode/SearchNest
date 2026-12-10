import { screen } from '@testing-library/react';
import { generatePath, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Routes } from '@/config/routes';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { buildImport, buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { ManageIndexes } from './ManageIndexes';

const indexes = vi.hoisted(() => ({ data: [] as unknown[], isPending: false, isError: false }));
const latest = vi.hoisted(() => ({ data: [] as unknown[] }));
const createIndex = vi.hoisted(() => vi.fn());

vi.mock('../api/getIndexes', () => ({ useGetIndexes: () => indexes }));
vi.mock('@/modules/imports/api/getLatestImports', () => ({ useGetLatestImports: () => latest }));
vi.mock('../api/createIndex', () => ({
  useCreateIndex: ({ onSuccess }: { onSuccess: (index: unknown) => void }) => ({
    mutate: (variables: unknown) => {
      createIndex(variables);
      onSuccess(buildIndex({ id: 'idx_new', status: 'setting_up' }));
    },
    isPending: false,
  }),
}));

const INDEXES = generatePath(Routes.workspace.indexes, { workspaceId: 'ws_1' });

const render = (workspace = buildWorkspace()) =>
  renderRoutes(
    [
      {
        element: (
          <CurrentWorkspaceProvider workspace={workspace}>
            <Outlet />
          </CurrentWorkspaceProvider>
        ),
        children: [
          { path: Routes.workspace.indexes, element: <ManageIndexes /> },
          { path: Routes.workspace.indexData, element: <p>Data tab</p> },
        ],
      },
    ],
    { path: INDEXES },
  );

beforeEach(() => {
  indexes.data = [];
  latest.data = [];
  createIndex.mockReset();
});

describe('ManageIndexes', () => {
  it('shows each index with its records and what is happening to it', () => {
    indexes.data = [
      buildIndex(),
      buildIndex({
        id: 'idx_2',
        name: 'Parts',
        status: 'setting_up',
        recordCount: 0,
        recordsUpdatedAt: null,
      }),
    ];
    latest.data = [buildImport({ indexId: 'idx_1', status: 'processing', progress: 0.45 })];
    render();

    expect(screen.getByText('Cars')).toBeTruthy();
    expect(screen.getByText('2,432')).toBeTruthy();
    expect(screen.getByText('Importing, 45%')).toBeTruthy();
    expect(
      screen.getByRole('progressbar', { name: 'Importing, 45%' }).getAttribute('aria-valuenow'),
    ).toBe('45');
    expect(screen.getByRole('link', { name: 'Cars' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Records' })).toBeTruthy();
    expect(screen.getByText('Parts')).toBeTruthy();
    expect(screen.getByText('No imports yet')).toBeTruthy();
    expect(screen.getAllByText('Setting up')).toHaveLength(1);
  });

  it('creates an index from its name and opens its Data tab', async () => {
    const { user, router } = render();

    await user.click(screen.getAllByRole('button', { name: 'New index' })[0]!);
    await user.type(screen.getByLabelText('Index name'), 'Parts');
    await user.click(screen.getByRole('button', { name: 'Create index' }));

    expect(createIndex).toHaveBeenCalledWith({ workspaceId: 'ws_1', body: { name: 'Parts' } });
    expect(router.state.location.pathname).toBe(
      generatePath(Routes.workspace.indexData, { workspaceId: 'ws_1', indexId: 'idx_new' }),
    );
  });

  it('asks for a name before creating', async () => {
    const { user } = render();

    await user.click(screen.getAllByRole('button', { name: 'New index' })[0]!);
    await user.click(screen.getByRole('button', { name: 'Create index' }));

    expect(await screen.findByText('Give the index a name.')).toBeTruthy();
    expect(createIndex).not.toHaveBeenCalled();
  });

  it('hides New index from members who cannot manage indexes', () => {
    render(buildWorkspace({ role: 'viewer', permissions: ['indexes:read', 'imports:read'] }));

    expect(screen.queryByRole('button', { name: 'New index' })).toBeNull();
    expect(screen.getByText('No indexes yet')).toBeTruthy();
  });
});
