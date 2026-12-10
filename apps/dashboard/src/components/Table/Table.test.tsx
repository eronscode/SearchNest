import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';

describe('Table', () => {
  it('shows a busy skeleton with one cell per column while loading', () => {
    render(
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Name</Table.HeaderCell>
            <Table.HeaderCell isHidden>Actions</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Skeleton columns={2} rows={3} label="Loading rows" />
      </Table>,
    );

    const skeleton = screen.getByLabelText('Loading rows');
    expect(skeleton.getAttribute('aria-busy')).toBe('true');
    expect(skeleton.querySelectorAll('tr')).toHaveLength(3);
    expect(skeleton.querySelectorAll('td')).toHaveLength(6);
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeTruthy();
  });
});
