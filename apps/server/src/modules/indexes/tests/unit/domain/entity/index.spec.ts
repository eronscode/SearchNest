import { describe, expect, it } from 'vitest';
import { Index } from '@/modules/indexes/domain/entity/index.entity.js';
import {
  FieldTypeChangedError,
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

  it('becomes ready once its fields are defined, keeping their order', () => {
    const index = newIndex();
    index.defineFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'number', isPrimaryKey: false },
    ]);
    expect(index.isReady).toBe(true);
    expect(index.fields.map((field) => [field.name, field.position])).toEqual([
      ['id', 0],
      ['price', 1],
    ]);
  });

  it('refuses invalid fields', () => {
    expect(() =>
      newIndex().defineFields([{ name: 'price', type: 'number', isPrimaryKey: false }]),
    ).toThrow(InvalidFieldsError);
  });

  it('accepts the same fields again without a change', () => {
    const index = newIndex();
    const fields = [
      { name: 'id', type: 'text' as const, isPrimaryKey: true },
      { name: 'price', type: 'number' as const, isPrimaryKey: false },
    ];
    expect(index.defineFields(fields)).toBe(true);
    expect(index.defineFields(fields)).toBe(false);
  });

  it('adds new fields to a ready index after the existing ones', () => {
    const index = newIndex();
    index.defineFields([{ name: 'id', type: 'text', isPrimaryKey: true }]);
    expect(
      index.defineFields([
        { name: 'id', type: 'text', isPrimaryKey: true },
        { name: 'colour', type: 'category', isPrimaryKey: false },
      ]),
    ).toBe(true);
    expect(index.fields.map((field) => [field.name, field.position])).toEqual([
      ['id', 0],
      ['colour', 1],
    ]);
  });

  it('refuses to change a type or the ID field of a ready index', () => {
    const index = newIndex();
    index.defineFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'number', isPrimaryKey: false },
    ]);
    expect(() =>
      index.defineFields([{ name: 'price', type: 'text', isPrimaryKey: false }]),
    ).toThrow(FieldTypeChangedError);
    expect(() => index.defineFields([{ name: 'sku', type: 'text', isPrimaryKey: true }])).toThrow(
      InvalidFieldsError,
    );
    expect(() =>
      index.defineFields([{ name: 'price', type: 'number', isPrimaryKey: true }]),
    ).toThrow(InvalidFieldsError);
  });

  it('treats a known field sent with other letter case or without isPrimaryKey as the same field', () => {
    const index = newIndex();
    index.defineFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'number', isPrimaryKey: false },
    ]);
    expect(
      index.defineFields([
        { name: 'Price', type: 'number', isPrimaryKey: false },
        { name: 'id', type: 'text', isPrimaryKey: false },
      ]),
    ).toBe(false);
  });

  it('names the storage of a job after the search index name', () => {
    const index = newIndex();
    expect(index.storageName('job-1')).toBe(`searchnest-records-${index.id}-job-1`);
  });

  it('starts over without fields', () => {
    const index = newIndex();
    index.defineFields([{ name: 'id', type: 'text', isPrimaryKey: true }]);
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

describe('Index field changes', () => {
  const readyIndex = () => {
    const index = newIndex();
    index.defineFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'text', isPrimaryKey: false },
    ]);
    return index;
  };

  it('plans a type change from the full list of fields, matching names in any case', () => {
    const index = readyIndex();
    const changes = index.planFieldChange(index.fieldsVersion, [
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'Price', type: 'number', isPrimaryKey: false },
    ]);
    expect(changes).toEqual([{ change: 'type', name: 'price', from: 'text', to: 'number' }]);
  });

  it('plans nothing when the list matches the current fields', () => {
    const index = readyIndex();
    expect(
      index.planFieldChange(
        index.fieldsVersion,
        index.fields.map(({ name, type, isPrimaryKey }) => ({ name, type, isPrimaryKey })),
      ),
    ).toEqual([]);
  });

  it('changes the type when the change is applied, and moves to a new fields version', () => {
    const index = readyIndex();
    const version = index.fieldsVersion;
    const changes = index.planFieldChange(version, [
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'price', type: 'number', isPrimaryKey: false },
    ]);

    expect(index.fieldsAfter(changes).map((field) => field.type)).toEqual(['text', 'number']);
    expect(index.fields.map((field) => field.type)).toEqual(['text', 'text']);

    index.applyFieldChange(changes, new Date());
    expect(index.fields.map((field) => field.type)).toEqual(['text', 'number']);
    expect(index.fieldsVersion).toBe(version + 1);
  });
});

describe('Index field deletes', () => {
  const readyIndex = () => {
    const index = newIndex();
    index.defineFields([
      { name: 'id', type: 'text', isPrimaryKey: true },
      { name: 'colour', type: 'category', isPrimaryKey: false },
    ]);
    return index;
  };

  it('plans a delete for a field missing from the list', () => {
    const index = readyIndex();
    expect(
      index.planFieldChange(index.fieldsVersion, [
        { name: 'id', type: 'text', isPrimaryKey: true },
      ]),
    ).toEqual([{ change: 'delete', name: 'colour', type: 'category' }]);
  });

  it('keeps a deleted field apart from the current fields', () => {
    const index = readyIndex();
    index.applyFieldChange([{ change: 'delete', name: 'colour', type: 'category' }], new Date());
    expect(index.fields.map((field) => field.name)).toEqual(['id']);
    expect(index.allFields.find((field) => field.name === 'colour')?.isDeleted).toBe(true);
  });
});
