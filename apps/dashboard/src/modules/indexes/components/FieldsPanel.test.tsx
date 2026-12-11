import { Permission } from '@searchnest/authorization';
import { screen, within } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CurrentWorkspaceContext } from '@/context/current-workspace.context';
import type { Import } from '@/modules/imports/types';
import { buildImport, buildIndex } from '@/test/builders';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { FieldsPanel } from './FieldsPanel';

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  error: null as unknown,
  onSuccess: undefined as (() => void) | undefined,
}));

vi.mock('../api/changeFields', () => ({
  useChangeFields: ({ onSuccess }: { onSuccess?: () => void } = {}) => {
    mocks.onSuccess = onSuccess;
    return { mutate: mocks.mutate, isPending: false, error: mocks.error };
  },
}));

const index = buildIndex({
  fieldsVersion: 4,
  fields: [
    { name: 'id', type: 'text', isPrimaryKey: true },
    { name: 'price', type: 'text', isPrimaryKey: false },
    { name: 'make', type: 'category', isPrimaryKey: false },
  ],
});

const EditablePanel = ({ imports }: { imports: Import[] }) => {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <FieldsPanel
      workspaceId="ws_1"
      index={index}
      imports={imports}
      isEditing={isEditing}
      onEditingChange={setIsEditing}
    />
  );
};

const renderPanel = (
  permissions = [Permission.IndexesManage, Permission.IndexesRead],
  imports: Import[] = [],
) =>
  renderRoutes([
    {
      path: '/',
      element: (
        <CurrentWorkspaceContext.Provider value={buildWorkspace({ permissions })}>
          <EditablePanel imports={imports} />
        </CurrentWorkspaceContext.Provider>
      ),
    },
  ]);

const typeOf = (field: string) => screen.getByRole('combobox', { name: `Type of ${field}` });

beforeEach(() => {
  mocks.mutate.mockReset();
  mocks.error = null;
});

describe('FieldsPanel', () => {
  it('lets only Members who manage indexes edit the fields', () => {
    renderPanel([Permission.IndexesRead]);
    expect(screen.queryByRole('button', { name: 'Edit fields' })).toBeNull();
    screen.getByText('price');
  });

  it('shows a type picker for every field, locked for the primary key', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));

    expect(typeOf('id')).toHaveProperty('disabled', true);
    expect(typeOf('price')).toHaveProperty('disabled', false);
    expect(typeOf('make')).toHaveProperty('disabled', false);
    screen.getByText('Primary key');
  });

  it('keeps Save disabled until something changes, and Cancel drops the changes', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    const save = screen.getByRole('button', { name: 'Save changes' });
    expect(save).toHaveProperty('disabled', true);

    await user.selectOptions(typeOf('price'), 'number');
    expect(save).toHaveProperty('disabled', false);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    expect(typeOf('price')).toHaveProperty('value', 'text');
  });

  it('confirms the list of changes and sends the full list of fields', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    await user.selectOptions(typeOf('price'), 'number');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    const dialog = screen.getByRole('alertdialog');
    within(dialog).getByText('Save 1 field change?');
    within(dialog).getByText('Change type');
    within(dialog).getByText('price');
    within(dialog).getByText('Text');
    within(dialog).getByText('Number');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(mocks.mutate.mock.calls[0]![0]).toEqual({
      workspaceId: 'ws_1',
      indexId: index.id,
      body: {
        fieldsVersion: 4,
        fields: [
          { name: 'id', type: 'text', isPrimaryKey: true },
          { name: 'price', type: 'number', isPrimaryKey: false },
          { name: 'make', type: 'category', isPrimaryKey: false },
        ],
      },
    });
  });

  it('deletes a field, but never the primary key, and warns before saving', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    expect(screen.getByRole('button', { name: 'Delete id' })).toHaveProperty('disabled', true);

    await user.click(screen.getByRole('button', { name: 'Delete make' }));
    expect(screen.queryByText('make')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    const dialog = screen.getByRole('alertdialog');
    within(dialog).getByText('Delete 1 field?');
    within(dialog).getByText("Its values are removed from all 2,432 records. You can't undo this.");
    within(dialog).getByText('make');
    await user.click(within(dialog).getByRole('button', { name: 'Delete 1 field' }));
    expect(
      mocks.mutate.mock.calls[0]![0].body.fields.map((field: { name: string }) => field.name),
    ).toEqual(['id', 'price']);
  });

  it('only warns about lost values when a field is deleted', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    await user.selectOptions(typeOf('price'), 'number');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).queryByText(/can't undo/)).toBeNull();
    within(dialog).getByRole('button', { name: 'Save changes' });
  });

  it('adds an empty field with a name and a type', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    await user.click(screen.getByRole('button', { name: 'Add field' }));
    const save = screen.getByRole('button', { name: 'Save changes' });
    expect(save).toHaveProperty('disabled', true);

    await user.type(screen.getByRole('textbox', { name: 'New field name' }), 'fuel');
    await user.selectOptions(typeOf('fuel'), 'category');
    await user.click(save);

    const dialog = screen.getByRole('alertdialog');
    within(dialog).getByText('Add');
    within(dialog).getByText('fuel');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(mocks.mutate.mock.calls[0]![0].body.fields[0]).toEqual({
      name: 'fuel',
      type: 'category',
      isPrimaryKey: false,
    });
  });

  it('refuses a new name that is taken or breaks the name rules', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    await user.click(screen.getByRole('button', { name: 'Add field' }));
    const name = screen.getByRole('textbox', { name: 'New field name' });

    await user.type(name, 'Price');
    screen.getByText('Another field has this name');
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveProperty('disabled', true);

    await user.clear(name);
    await user.type(name, '_secret');
    screen.getByText('A field name cannot start with _');
  });

  it('keeps Save disabled while an import waits or runs', async () => {
    const { user } = renderPanel(undefined, [buildImport({ status: 'queued' })]);
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    await user.selectOptions(typeOf('price'), 'number');

    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveProperty('disabled', true);
    screen.getByText('Wait for the import to finish');
  });

  it('says someone else changed the fields and stays in edit mode', async () => {
    mocks.error = Object.assign(new Error('Conflict'), {
      isAxiosError: true,
      response: { data: { code: 'fields_changed', status: 409, detail: 'Changed' } },
    });
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));

    screen.getByText('Someone else changed the fields. Reload to see their changes.');
    screen.getByRole('button', { name: 'Save changes' });
  });

  it('leaves edit mode once the change is saved', async () => {
    const { user } = renderPanel();
    await user.click(screen.getByRole('button', { name: 'Edit fields' }));
    mocks.onSuccess?.();

    await screen.findByRole('button', { name: 'Edit fields' });
    expect(screen.queryByRole('combobox')).toBeNull();
  });
});
