import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CurrentWorkspaceContext } from '@/context/current-workspace.context';
import { buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { ImportDataButton } from './ImportDataButton';

const render = (blockedReason?: 'field-changes' | 'editing-fields') =>
  renderRoutes([
    {
      path: '/',
      element: (
        <CurrentWorkspaceContext.Provider value={buildWorkspace()}>
          <ImportDataButton workspaceId="ws_1" index={buildIndex()} blockedReason={blockedReason} />
        </CurrentWorkspaceContext.Provider>
      ),
    },
  ]);

describe('ImportDataButton', () => {
  it('waits for field changes to finish', () => {
    render('field-changes');
    expect(screen.getByRole('button', { name: 'Import data' })).toHaveProperty('disabled', true);
    screen.getByText('Wait for the field changes to finish');
  });

  it('waits while the fields are being edited', () => {
    render('editing-fields');
    expect(screen.getByRole('button', { name: 'Import data' })).toHaveProperty('disabled', true);
    expect(screen.queryByText('Wait for the field changes to finish')).toBeNull();
  });

  it('is enabled otherwise', () => {
    render();
    expect(screen.getByRole('button', { name: 'Import data' })).toHaveProperty('disabled', false);
  });
});
