import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { buildDetectedField } from '@/test/builders';
import type { Detection } from '../detection/types';
import { CheckFields } from './CheckFields';

const detection: Detection = {
  rowCount: 10,
  rejectedRowCount: 1,
  ignoredNames: ['_internal'],
  fields: [
    buildDetectedField({ name: 'id' }),
    buildDetectedField({
      name: 'oem',
      type: 'number',
      unique: false,
      invalidCount: 2,
      invalidCounts: {
        text: 0,
        category: 0,
        number: 2,
        boolean: 10,
        date: 10,
        link: 10,
        image_link: 10,
      },
      invalidValues: {
        text: [],
        category: [],
        number: [
          { row: 3, value: 'call us' },
          { row: 7, value: 'n/a' },
        ],
        boolean: [],
        date: [],
        link: [],
        image_link: [],
      },
    }),
  ],
};

const renderCheck = (shown: Detection = detection) => {
  const onConfirm = vi.fn();
  render(
    <I18nextProvider i18n={i18n}>
      <CheckFields
        file={new File(['id'], 'cars.csv')}
        detection={shown}
        isBusy={false}
        onChooseAnother={vi.fn()}
        onConfirm={onConfirm}
      />
    </I18nextProvider>,
  );
  return { user: userEvent.setup(), onConfirm };
};

describe('CheckFields', () => {
  it('warns about values that will be rejected and offers Text instead', async () => {
    const { user } = renderCheck();

    screen.getByText("2 values aren't numbers. Those rows will be rejected.");
    screen.getByText('"call us" (row 3), "n/a" (row 7)');
    expect(screen.getByText(/1 row doesn't have one value per column/)).toBeTruthy();
    expect(screen.getByText(/_internal/)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Use Text' }));

    expect((screen.getByLabelText('Type of oem') as HTMLSelectElement).value).toBe('text');
    expect(screen.queryByText(/aren't numbers/)).toBeNull();
  });

  it('picks the only field that can be the primary key and confirms every field with its type', async () => {
    const { user, onConfirm } = renderCheck();

    await user.click(screen.getByRole('button', { name: 'Confirm and import 10 rows' }));

    expect(onConfirm).toHaveBeenCalledWith([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'oem', type: 'number', isPrimaryKey: false },
    ]);
  });

  it('asks for the primary key when more than one field can be it', async () => {
    const { user, onConfirm } = renderCheck({
      ...detection,
      fields: [...detection.fields, buildDetectedField({ name: 'sku' })],
    });

    await user.click(screen.getByRole('button', { name: 'Confirm and import 10 rows' }));
    expect(screen.getByText('Choose the primary key to continue.')).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.selectOptions(screen.getByLabelText('Primary key'), 'sku');
    await user.click(screen.getByRole('button', { name: 'Confirm and import 10 rows' }));

    expect(onConfirm).toHaveBeenCalledWith([
      { name: 'id', type: 'text', isPrimaryKey: false },
      { name: 'oem', type: 'number', isPrimaryKey: false },
      { name: 'sku', type: 'text', isPrimaryKey: true },
    ]);
  });

  it('lists every bad value in a dialog', async () => {
    const values = Array.from({ length: 60 }, (_, n) => ({ row: n + 1, value: `bad ${n + 1}` }));
    const { user } = renderCheck({
      ...detection,
      fields: [
        buildDetectedField({ name: 'id' }),
        buildDetectedField({
          name: 'year',
          type: 'number',
          unique: false,
          invalidCount: 60,
          invalidCounts: { ...detection.fields[1]!.invalidCounts, number: 60 },
          invalidValues: { ...detection.fields[1]!.invalidValues, number: values },
        }),
      ],
    });

    await user.click(screen.getByRole('button', { name: 'See all 60' }));

    const dialog = await screen.findByRole('dialog', {
      name: "Values in year that aren't numbers",
    });
    expect(dialog.textContent).toContain('bad 50');
    expect(dialog.textContent).not.toContain('bad 51');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog').textContent).toContain('bad 60');
  });

  it('explains why no column can be the primary key', () => {
    renderCheck({
      ...detection,
      fields: [
        buildDetectedField({
          name: 'title',
          unique: false,
          primaryKeyProblem: { kind: 'duplicate', value: 'Golf', rows: [2, 9] },
        }),
        buildDetectedField({
          name: 'sku',
          unique: false,
          primaryKeyProblem: { kind: 'empty', count: 3 },
        }),
      ],
    });

    screen.getByText('This file has no primary key');
    const items = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toEqual(['sku: empty in 3 rows', 'title: "Golf" is in rows 2 and 9']);
  });
});
