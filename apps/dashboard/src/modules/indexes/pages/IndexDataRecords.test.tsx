import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { generatePath, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Routes } from '@/config/routes';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import type { RecordsParams } from '../api/getRecords';
import { IndexRecords } from './IndexData';

const index = vi.hoisted(() => ({
  data: undefined as unknown,
  isPending: false,
  isError: false,
  refetch: () => undefined,
}));
const records = vi.hoisted(() => ({
  calls: [] as unknown[],
  data: undefined as unknown,
  isError: false,
  isPlaceholderData: false,
  refetch: () => undefined,
}));

vi.mock('../api/getIndex', () => ({ useGetIndex: () => index }));
vi.mock('@/modules/imports/api/getImports', () => ({
  useGetImports: () => ({ data: [], isPending: false, isError: false, isSuccess: true }),
}));
vi.mock('../api/getRecords', () => ({
  useGetRecords: (params: RecordsParams) => {
    records.calls.push(params);
    return records;
  },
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
        children: [{ path: Routes.workspace.indexData, element: <IndexRecords /> }],
      },
    ],
    {
      path: generatePath(Routes.workspace.indexData, { workspaceId: 'ws_1', indexId: 'idx_1' }),
    },
  );

const car = (n: number) => ({
  id: `car-${n}`,
  values: { id: `car-${n}`, make: 'Fiat', price: 1000 + n, automatic: n % 2 === 0 },
});

beforeEach(() => {
  records.calls = [];
  records.data = undefined;
  index.data = buildIndex({
    fields: [
      { name: 'make', type: 'category', isPrimaryKey: false },
      { name: 'price', type: 'number', isPrimaryKey: false },
      { name: 'automatic', type: 'boolean', isPrimaryKey: false },
      { name: 'id', type: 'text', isPrimaryKey: true },
    ],
  });
});

describe('IndexRecords', () => {
  it('shows a skeleton while the records load', async () => {
    render();

    await screen.findByLabelText('Loading records');
  });

  it('shows the records with the ID field first', async () => {
    records.data = { records: [car(1), car(2)], total: 2, next: null };
    render();

    const headers = (await screen.findAllByRole('columnheader')).map((cell) => cell.textContent);
    expect(headers.slice(0, 2)).toEqual(['id', 'make']);
    screen.getByText('car-1');
    screen.getByText('1001');
    screen.getByText('Yes');
    screen.getByText('Showing 1–2 of 2');
  });

  it('pages forward with the cursor and back again', async () => {
    const user = userEvent.setup();
    records.data = {
      records: Array.from({ length: 100 }, (_, n) => car(n)),
      total: 150,
      next: 'cursor-1',
    };
    render();

    await user.click(await screen.findByRole('button', { name: 'Next' }));
    expect(records.calls.at(-1)).toMatchObject({ after: 'cursor-1', search: '' });
    screen.getByText('Showing 101–200 of 150');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(records.calls.at(-1)).toMatchObject({ after: null });
  });

  it('searches and says when nothing matches', async () => {
    const user = userEvent.setup();
    records.data = { records: [], total: 0, next: null };
    render();

    await user.type(
      await screen.findByRole('searchbox', { name: 'Search records' }),
      'golf{Enter}',
    );

    expect(records.calls.at(-1)).toMatchObject({ search: 'golf', after: null });
    screen.getByText('No records match "golf".');
  });

  it('opens a record with every field', async () => {
    const user = userEvent.setup();
    records.data = { records: [car(7)], total: 1, next: null };
    render();

    await user.click(await screen.findByText('car-7'));

    const dialog = await screen.findByRole('dialog', { name: 'Record car-7' });
    expect(dialog.textContent).toContain('1007');
  });
});
