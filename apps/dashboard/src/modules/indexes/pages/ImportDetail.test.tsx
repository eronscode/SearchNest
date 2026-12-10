import { screen } from '@testing-library/react';
import { generatePath, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Routes } from '@/config/routes';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { buildImport, buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { ImportDetail } from './ImportDetail';

const item = vi.hoisted(() => ({
  data: undefined as unknown,
  isPending: false,
  isError: false,
  refetch: () => undefined,
}));

vi.mock('@/modules/imports/api/getImport', () => ({ useGetImport: () => item }));
vi.mock('../api/getIndex', () => ({
  useGetIndex: () => ({ data: buildIndex(), isPending: false, isError: false }),
}));

const render = () =>
  renderRoutes(
    [
      {
        element: (
          <CurrentWorkspaceProvider workspace={buildWorkspace()}>
            <Outlet />
          </CurrentWorkspaceProvider>
        ),
        children: [{ path: Routes.workspace.importDetail, element: <ImportDetail /> }],
      },
    ],
    {
      path: generatePath(Routes.workspace.importDetail, {
        workspaceId: 'ws_1',
        indexId: 'idx_1',
        importId: 'imp_1',
      }),
    },
  );

describe('ImportDetail', () => {
  beforeEach(() => {
    item.data = undefined;
  });

  it('shows the progress of a running import', () => {
    item.data = buildImport({ status: 'processing', progress: 0.45, rejectedCount: 0 });
    render();

    expect(screen.getByText('Importing cars.csv, 45%')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('45');
  });

  it('says when an import is waiting to start', () => {
    item.data = buildImport({ status: 'queued', progress: 0, rejectedCount: 0 });
    render();

    expect(screen.getByText('cars.csv is waiting to start')).toBeTruthy();
  });
});
