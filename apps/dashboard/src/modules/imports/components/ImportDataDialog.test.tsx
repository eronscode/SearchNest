import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildDetectedField, buildImport, buildIndex } from '@/test/builders';
import { renderRoutes } from '@/test/renderWithProviders';
import type { DetectionState } from '../hooks/useFieldDetection';
import { ImportDataDialog } from './ImportDataDialog';

const mocks = vi.hoisted(() => ({
  detection: { status: 'idle' } as DetectionState,
  fields: [] as unknown[],
  run: vi.fn(),
  reset: vi.fn(),
}));

vi.mock('../hooks/useFieldDetection', () => ({
  useFieldDetection: () => ({
    state: mocks.detection,
    detect: (file: File) => {
      mocks.detection = {
        status: 'ready',
        file,
        detection: {
          fields: mocks.fields as never,
          rowCount: 3,
          rejectedRowCount: 0,
          ignoredNames: [],
        },
      };
    },
    reset: vi.fn(),
  }),
}));
vi.mock('../hooks/useImportFile', () => ({
  useImportFile: () => ({
    state: { status: 'idle' },
    run: mocks.run,
    reset: mocks.reset,
    isRunning: false,
  }),
}));

const openWithFile = async (index = buildIndex()) => {
  const user = userEvent.setup();
  renderRoutes([
    {
      path: '/',
      element: <ImportDataDialog workspaceId="ws_1" index={index} isOpen onOpenChange={vi.fn()} />,
    },
  ]);
  await user.click(screen.getByRole('button', { name: /Upload a file/ }));
  await user.upload(
    document.querySelector<HTMLInputElement>('input[type=file]')!,
    new File(['[]'], 'cars.json'),
  );
  return user;
};

beforeEach(() => {
  mocks.detection = { status: 'idle' };
  mocks.run.mockReset().mockResolvedValue(buildImport());
});

describe('ImportDataDialog', () => {
  it('leaves a field deleted before unticked, and adds it back when ticked', async () => {
    mocks.fields = [
      buildDetectedField({ name: 'id' }),
      buildDetectedField({ name: 'price', type: 'number' }),
      buildDetectedField({ name: 'Colour', type: 'category', examples: ['Red'] }),
    ];
    const user = await openWithFile(buildIndex({ deletedFieldNames: ['colour'] }));

    screen.getByText('Deleted before');
    const checkbox = screen.getByRole('checkbox', { name: /Colour/ });
    expect(checkbox).toHaveProperty('checked', false);
    await user.click(checkbox);
    await user.click(screen.getByRole('button', { name: 'Start import' }));

    expect(mocks.run.mock.calls[0]![0].fields).toContainEqual({
      name: 'Colour',
      type: 'category',
      isPrimaryKey: false,
    });
  });

  it('adds the new fields of a file by default', async () => {
    mocks.fields = [
      buildDetectedField({ name: 'id' }),
      buildDetectedField({ name: 'price', type: 'number' }),
      buildDetectedField({ name: 'colour', type: 'category', examples: ['Red'] }),
    ];
    const user = await openWithFile();

    screen.getByText('1 new field');
    screen.getByText('In this file: Red');
    await user.click(screen.getByRole('button', { name: 'Start import' }));

    expect(mocks.run).toHaveBeenCalledWith(
      expect.objectContaining({
        fields: [{ name: 'colour', type: 'category', isPrimaryKey: false }],
        replace: false,
      }),
    );
  });

  it('leaves out the new fields the member unticks', async () => {
    mocks.fields = [buildDetectedField({ name: 'id' }), buildDetectedField({ name: 'colour' })];
    const user = await openWithFile();

    await user.click(screen.getByRole('checkbox', { name: /colour/ }));
    screen.getByText('Not imported');
    await user.click(screen.getByRole('button', { name: 'Start import' }));

    expect(mocks.run).toHaveBeenCalledWith(expect.objectContaining({ fields: undefined }));
  });

  it('forgets the last import attempt when another file is picked', async () => {
    mocks.fields = [buildDetectedField({ name: 'id' })];
    mocks.reset.mockClear();
    await openWithFile();

    expect(mocks.reset).toHaveBeenCalledTimes(1);
  });

  it('explains replacing all records in a popover', async () => {
    mocks.fields = [buildDetectedField({ name: 'id' })];
    const user = await openWithFile();

    await user.click(screen.getByRole('button', { name: 'What does replacing all records do?' }));

    screen.getByText(/The Index will contain only the records in this file/);
  });

  it('stops a file without the ID field', async () => {
    mocks.fields = [buildDetectedField({ name: 'sku' })];
    await openWithFile();

    screen.getByText(/This file has no id column/);
    expect(screen.getByRole('button', { name: 'Start import' }).hasAttribute('disabled')).toBe(
      true,
    );
  });
});
