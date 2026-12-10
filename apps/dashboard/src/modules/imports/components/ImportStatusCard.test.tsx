import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildImport } from '@/test/builders';
import { renderRoutes } from '@/test/renderWithProviders';
import type { Import } from '../types';
import { ImportStatusCard } from './ImportStatusCard';

const render = (imports: Import[]) =>
  renderRoutes([
    {
      path: '/',
      element: <ImportStatusCard imports={imports} />,
    },
  ]);

describe('ImportStatusCard', () => {
  beforeEach(() => localStorage.clear());

  it('shows nothing when no import is running or failed', () => {
    render([buildImport({ status: 'succeeded' })]);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows a queued import and how many wait after it', () => {
    render([
      buildImport({ id: 'imp_3', fileName: 'third.json', status: 'queued' }),
      buildImport({ id: 'imp_2', fileName: 'second.json', status: 'queued' }),
    ]);
    expect(screen.getByText('second.json is waiting to start')).toBeTruthy();
    expect(screen.getByText('1 more queued after it')).toBeTruthy();
  });

  it('shows a running job that is not a file import', () => {
    render([buildImport({ kind: 'delete_records', fileName: null, status: 'processing' })]);
    expect(screen.getByText('Deleting all records')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows a field change while it waits and while it runs', () => {
    const change = { kind: 'change_fields' as const, fileName: null };
    const { unmount } = render([buildImport({ ...change, status: 'queued' })]);
    expect(screen.getByText('Waiting to update fields')).toBeTruthy();
    unmount();

    render([buildImport({ ...change, status: 'processing', progress: 0.45 })]);
    expect(screen.getByText('Updating fields, 45%')).toBeTruthy();
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('shows no progress while it only adds fields', () => {
    render([
      buildImport({
        kind: 'change_fields',
        fileName: null,
        status: 'processing',
        progress: 0,
        fieldChanges: [{ change: 'add', name: 'fuel', type: 'category' }],
      }),
    ]);
    expect(screen.getByText('Adding fields')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('shows a failed field change with its reason', () => {
    render([
      buildImport({
        kind: 'change_fields',
        fileName: null,
        status: 'failed',
        failureReason: 'Some records could not be rewritten, so nothing was changed',
      }),
    ]);
    expect(screen.getByText('Updating fields failed')).toBeTruthy();
    expect(
      screen.getByText('Some records could not be rewritten, so nothing was changed'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
  });

  it('shows a failed import until it is dismissed', async () => {
    const failed = buildImport({ status: 'failed', failureReason: 'The file is empty' });
    const view = render([failed]);
    expect(screen.getByText('cars.csv failed')).toBeTruthy();
    expect(screen.getByText('The file is empty')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('cars.csv failed')).toBeNull();

    view.unmount();
    render([failed]);
    expect(screen.queryByText('cars.csv failed')).toBeNull();
  });

  it('hides an old failure once a later import succeeds', () => {
    render([
      buildImport({ id: 'imp_2', status: 'succeeded' }),
      buildImport({ id: 'imp_1', status: 'failed', failureReason: 'The file is empty' }),
    ]);
    expect(screen.queryByText('cars.csv failed')).toBeNull();
  });
});
