import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { FileDrop } from './FileDrop';

const renderDrop = (file?: File) => {
  const onFile = vi.fn();
  render(
    <I18nextProvider i18n={i18n}>
      <FileDrop file={file} onFile={onFile} />
    </I18nextProvider>,
  );
  return { onFile, input: document.querySelector<HTMLInputElement>('input[type=file]')! };
};

describe('FileDrop', () => {
  it('asks for a file until one is chosen', () => {
    renderDrop();

    screen.getByText('Drop a file here or choose one');
    expect(screen.queryByText('Change')).toBeNull();
  });

  it('shows the chosen file with a way to change it', () => {
    renderDrop(new File(['x'.repeat(2048)], 'cars.json'));

    screen.getByText('cars.json');
    screen.getByText(/^JSON, 2/);
    screen.getByText('Change');
    expect(screen.queryByText('Drop a file here or choose one')).toBeNull();
  });

  it('passes on a CSV or JSON file and refuses other types', async () => {
    const { onFile, input } = renderDrop();
    const user = userEvent.setup({ applyAccept: false });

    await user.upload(input, new File(['a'], 'notes.txt'));
    expect(onFile).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe('Choose a CSV or JSON file.');

    const csv = new File(['id\n1'], 'cars.csv');
    await user.upload(input, csv);
    expect(onFile).toHaveBeenCalledWith(csv);
  });
});
