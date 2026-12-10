import { describe, expect, it } from 'vitest';
import { Index } from '@/modules/indexes/domain/entity/index.entity.js';
import {
  FieldsAlreadyConfirmedError,
  InvalidFieldsError,
} from '@/modules/indexes/domain/error/indexes.errors.js';

const newIndex = () =>
  Index.create({
    workspaceId: 'workspace-1',
    name: 'Cars',
    createdByMemberId: 'member-1',
    searchIndexPrefix: 'searchnest',
  });

describe('Index', () => {
  it('starts setting up with its own search index name', () => {
    const index = newIndex();
    expect(index.status).toBe('setting_up');
    expect(index.searchIndexName).toBe(`searchnest-records-${index.id}`);
  });

  it('becomes ready once its fields are confirmed, keeping their order', () => {
    const index = newIndex();
    index.confirmFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'number', isPrimaryKey: false },
    ]);
    expect(index.isReady).toBe(true);
    expect(index.fields.map((field) => [field.name, field.position])).toEqual([
      ['id', 0],
      ['price', 1],
    ]);
  });

  it('refuses invalid fields and a second confirmation', () => {
    const index = newIndex();
    expect(() =>
      index.confirmFields([{ name: 'price', type: 'number', isPrimaryKey: false }]),
    ).toThrow(InvalidFieldsError);
    index.confirmFields([{ name: 'id', type: 'text', isPrimaryKey: true }]);
    expect(() => index.confirmFields([{ name: 'id', type: 'text', isPrimaryKey: true }])).toThrow(
      FieldsAlreadyConfirmedError,
    );
  });

  it('names the storage of a job after the search index name', () => {
    const index = newIndex();
    expect(index.storageName('job-1')).toBe(`searchnest-records-${index.id}-job-1`);
  });

  it('starts over without fields', () => {
    const index = newIndex();
    index.confirmFields([{ name: 'id', type: 'text', isPrimaryKey: true }]);
    index.startOver();
    expect(index.status).toBe('setting_up');
    expect(index.fields).toEqual([]);
  });

  it('keeps the first time it was hidden', () => {
    const index = newIndex();
    index.hide(new Date('2026-11-29T10:00:00Z'));
    index.hide(new Date('2026-11-29T11:00:00Z'));
    expect(index.deletedAt).toEqual(new Date('2026-11-29T10:00:00Z'));
  });
});
