import type { Client } from '@opensearch-project/opensearch';
import type { Redis } from 'ioredis';
import request from 'supertest';
import { CommandBus } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { WriteRecordsCommand } from '@/modules/indexes/index.js';
import { REDIS } from '@/platform/cache/redis.js';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import {
  resetAccounts,
  resetIndexesAndImports,
  startTestApi,
  type TestApi,
} from '@test/setup/api.js';
import {
  type SignedInOwner,
  signInMemberWithRole,
  signInOwnerWithWorkspace,
} from '@test/setup/members.js';

type FieldDefinition = { name: string; type: string; isPrimaryKey: boolean };

const CAR_FIELDS: FieldDefinition[] = [
  { name: 'id', type: 'text', isPrimaryKey: true },
  { name: 'make', type: 'category', isPrimaryKey: false },
  { name: 'price', type: 'text', isPrimaryKey: false },
];

const CARS_CSV = [
  'id,make,price',
  'car-1,Volkswagen,12500',
  'car-2,Toyota,call us',
  'car-3,Fiat,',
  '',
].join('\n');

let api: TestApi;
let owner: SignedInOwner;
let indexPath: string;
const http = () => request(api.app.getHttpServer());

async function createIndexWithCars(): Promise<void> {
  const created = await http()
    .post(`/v1/workspaces/${owner.workspaceId}/indexes`)
    .set(owner.auth)
    .send({ name: 'Cars' })
    .expect(201);
  indexPath = `/v1/workspaces/${owner.workspaceId}/indexes/${created.body.id}`;
  const content = CARS_CSV;
  const uploaded = await http()
    .post(`${indexPath}/uploads`)
    .set(owner.auth)
    .send({ fileName: 'cars.csv', sizeBytes: Buffer.byteLength(content) })
    .expect(201);
  api.storage.upload(uploaded.body.url, content);
  await http()
    .post(`${indexPath}/imports`)
    .set(owner.auth)
    .send({ uploadId: uploaded.body.uploadId, fields: CAR_FIELDS })
    .expect(202);
  await api.runWorker();
}

const getIndex = async () => (await http().get(indexPath).set(owner.auth).expect(200)).body;

const records = async () => {
  const { body } = await http().get(`${indexPath}/records`).set(owner.auth).expect(200);
  return Object.fromEntries(
    (body.records as { id: string; values: Record<string, unknown> }[]).map((record) => [
      record.id,
      record.values,
    ]),
  );
};

const withType = (name: string, type: string) =>
  CAR_FIELDS.map((field) => (field.name === name ? { ...field, type } : field));

async function changeFields(fields: FieldDefinition[], expected = 202) {
  const { fieldsVersion } = await getIndex();
  return http()
    .put(`${indexPath}/fields`)
    .set(owner.auth)
    .send({ fieldsVersion, fields })
    .expect(expected);
}

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.app.close());

beforeEach(async () => {
  await resetAccounts(api);
  await resetIndexesAndImports(api);
  await api.app.get<Redis>(REDIS).flushdb();
  owner = await signInOwnerWithWorkspace(api);
});

describe('changing a field type', () => {
  it('queues the change and keeps the old fields and records until it runs', async () => {
    await createIndexWithCars();

    const queued = await changeFields(withType('price', 'number'));

    expect(queued.body).toMatchObject({
      kind: 'change_fields',
      status: 'queued',
      fieldChanges: [{ change: 'type', name: 'price', from: 'text', to: 'number' }],
    });
    expect((await getIndex()).fields).toEqual(CAR_FIELDS);
    expect((await records())['car-1']).toMatchObject({ price: '12500' });
  });

  it('converts every record, clears values that do not fit and keeps their records', async () => {
    await createIndexWithCars();
    const before = await getIndex();

    const queued = await changeFields(withType('price', 'number'));
    await api.runWorker();

    const job = await http().get(`${indexPath}/imports/${queued.body.id}`).set(owner.auth);
    expect(job.body).toMatchObject({
      status: 'succeeded',
      progress: 1,
      previousRecordCount: 3,
      updatedCount: 3,
      clearedValues: [{ field: 'price', count: 1 }],
    });
    const index = await getIndex();
    expect(index.fields).toEqual(withType('price', 'number'));
    expect(index.fieldsVersion).toBe(before.fieldsVersion + 1);
    expect(index.recordCount).toBe(3);
    expect(await records()).toEqual({
      'car-1': { id: 'car-1', make: 'Volkswagen', price: 12500 },
      'car-2': { id: 'car-2', make: 'Toyota' },
      'car-3': { id: 'car-3', make: 'Fiat' },
    });
  });

  it('answers 200 and starts nothing when the fields are the same', async () => {
    await createIndexWithCars();

    const { body } = await changeFields(CAR_FIELDS, 200);

    expect(body).toEqual({ changed: false });
    const imports = await http().get(`${indexPath}/imports`).set(owner.auth).expect(200);
    expect(imports.body.imports).toHaveLength(1);
  });
});

describe('records written just before a change', () => {
  it('rewrites records that search does not show yet', async () => {
    await createIndexWithCars();
    const index = await getIndex();
    const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
    const alias = `${prefix}-records-${index.id}`;
    await api.app
      .get<Client>(OPENSEARCH)
      .indices.putSettings({ index: alias, body: { index: { refresh_interval: '-1' } } });
    await api.app
      .get(CommandBus)
      .execute(
        new WriteRecordsCommand(owner.workspaceId, index.id, null, [
          { id: 'car-9', make: 'Fiat', price: '9900' },
        ]),
      );

    await changeFields(withType('price', 'number'));
    await api.runWorker();

    expect((await records())['car-9']).toEqual({ id: 'car-9', make: 'Fiat', price: 9900 });
  });
});

describe('deleting a field', () => {
  it('removes the field and its values from every record and from search', async () => {
    await createIndexWithCars();

    const queued = await changeFields(CAR_FIELDS.filter((field) => field.name !== 'make'));
    expect(queued.body.fieldChanges).toEqual([
      { change: 'delete', name: 'make', type: 'category' },
    ]);
    await api.runWorker();

    const index = await getIndex();
    expect(index.fields.map((field: FieldDefinition) => field.name)).toEqual(['id', 'price']);
    expect(index.deletedFieldNames).toEqual(['make']);
    expect(await records()).toEqual({
      'car-1': { id: 'car-1', price: '12500' },
      'car-2': { id: 'car-2', price: 'call us' },
      'car-3': { id: 'car-3' },
    });
    const search = await http().get(`${indexPath}/records?q=Toyota`).set(owner.auth).expect(200);
    expect(search.body.records).toEqual([]);
  });
});

describe('adding a field', () => {
  it('adds an empty field without rewriting any record', async () => {
    await createIndexWithCars();
    const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
    const storages = async () => {
      const { body } = await api.app
        .get<Client>(OPENSEARCH)
        .cat.indices({ index: `${prefix}-records-${(await getIndex()).id}-*`, format: 'json' });
      return (body as { index: string }[]).map((entry) => entry.index);
    };
    const before = await storages();

    const queued = await changeFields([
      ...CAR_FIELDS,
      { name: 'fuel', type: 'category', isPrimaryKey: false },
    ]);
    expect(queued.body.fieldChanges).toEqual([{ change: 'add', name: 'fuel', type: 'category' }]);
    await api.runWorker();

    const job = await http().get(`${indexPath}/imports/${queued.body.id}`).set(owner.auth);
    expect(job.body).toMatchObject({ status: 'succeeded', updatedCount: 0, receivedCount: 0 });
    expect((await getIndex()).fields.at(-1)).toEqual({
      name: 'fuel',
      type: 'category',
      isPrimaryKey: false,
    });
    expect(await storages()).toEqual(before);
    expect((await records())['car-1']).toEqual({ id: 'car-1', make: 'Volkswagen', price: '12500' });
  });
});

describe('one change at a time', () => {
  async function queueImport(expected: number) {
    const content = 'id,make\ncar-9,Fiat\n';
    const uploaded = await http()
      .post(`${indexPath}/uploads`)
      .set(owner.auth)
      .send({ fileName: 'more.csv', sizeBytes: Buffer.byteLength(content) })
      .expect(201);
    api.storage.upload(uploaded.body.url, content);
    return http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: uploaded.body.uploadId })
      .expect(expected);
  }

  it('refuses to change fields while an import waits or runs', async () => {
    await createIndexWithCars();
    await queueImport(202);

    const { body } = await changeFields(withType('price', 'number'), 409);

    expect(body.code).toBe('index_busy');
  });

  it('refuses to start an import while a field change waits or runs', async () => {
    await createIndexWithCars();
    await changeFields(withType('price', 'number'));

    const { body } = await queueImport(409);

    expect(body).toMatchObject({
      code: 'index_busy',
      detail: 'Wait for the field changes to finish',
    });
  });

  it('refuses a change based on fields that changed since', async () => {
    await createIndexWithCars();
    const { fieldsVersion } = await getIndex();
    await changeFields(withType('price', 'number'));
    await api.runWorker();

    const { body } = await http()
      .put(`${indexPath}/fields`)
      .set(owner.auth)
      .send({ fieldsVersion, fields: withType('make', 'text') })
      .expect(409);

    expect(body.code).toBe('fields_changed');
  });

  it('accepts only the first of two changes sent at the same moment', async () => {
    await createIndexWithCars();
    const { fieldsVersion } = await getIndex();
    const send = (fields: FieldDefinition[]) =>
      http().put(`${indexPath}/fields`).set(owner.auth).send({ fieldsVersion, fields });

    const responses = await Promise.all([
      send(withType('price', 'number')),
      send(withType('make', 'text')),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([202, 409]);
    expect(responses.find((response) => response.status === 409)!.body.code).toBe('index_busy');
  });
});

describe('checking a field change', () => {
  const send = async (body: object, auth = owner.auth) =>
    http().put(`${indexPath}/fields`).set(auth).send(body);

  it('answers 422 with a pointer for invalid fields', async () => {
    await createIndexWithCars();
    const { fieldsVersion } = await getIndex();
    const problems = async (fields: FieldDefinition[]) => {
      const response = await send({ fieldsVersion, fields });
      expect(response.status).toBe(422);
      return (response.body.errors as { pointer: string }[]).map((error) => error.pointer);
    };

    expect(await problems([])).toContain('#/fields');
    expect(await problems(CAR_FIELDS.slice(1))).toContain('#/fields');
    expect(
      await problems([
        { ...CAR_FIELDS[0]!, isPrimaryKey: false },
        { ...CAR_FIELDS[1]!, isPrimaryKey: true },
        CAR_FIELDS[2]!,
      ]),
    ).toContain('#/fields/1/isPrimaryKey');
    expect(
      await problems([...CAR_FIELDS, { name: '_hidden', type: 'text', isPrimaryKey: false }]),
    ).toContain('#/fields/3/name');
    expect(
      await problems([...CAR_FIELDS, { name: 'Make', type: 'text', isPrimaryKey: false }]),
    ).toContain('#/fields/3/name');
    const tooMany = Array.from({ length: 201 }, (_, position) => ({
      name: `field${position}`,
      type: 'text',
      isPrimaryKey: position === 0,
    }));
    expect(await problems(tooMany)).toContain('#/fields');
  });

  it('waits until the index has fields', async () => {
    const created = await http()
      .post(`/v1/workspaces/${owner.workspaceId}/indexes`)
      .set(owner.auth)
      .send({ name: 'Empty' })
      .expect(201);
    indexPath = `/v1/workspaces/${owner.workspaceId}/indexes/${created.body.id}`;

    const response = await send({ fieldsVersion: 1, fields: CAR_FIELDS });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('index_not_ready');
  });

  it('lets only Members who manage indexes change fields', async () => {
    await createIndexWithCars();
    const viewer = await signInMemberWithRole(api, owner.workspaceId, 'viewer');

    const response = await send({ fieldsVersion: 1, fields: CAR_FIELDS }, viewer.auth);

    expect(response.status).toBe(403);
  });

  it('answers 404 for an unknown or deleted index', async () => {
    await createIndexWithCars();
    const body = { fieldsVersion: (await getIndex()).fieldsVersion, fields: CAR_FIELDS };
    const unknown = await http()
      .put(`/v1/workspaces/${owner.workspaceId}/indexes/${crypto.randomUUID()}/fields`)
      .set(owner.auth)
      .send(body);
    expect(unknown.status).toBe(404);

    await http().delete(indexPath).set(owner.auth).expect(204);
    expect((await send(body)).status).toBe(404);
  });
});

describe('a deleted field in a later import', () => {
  it('adds the field again, empty on older records', async () => {
    await createIndexWithCars();
    await changeFields(CAR_FIELDS.filter((field) => field.name !== 'make'));
    await api.runWorker();

    const content = 'id,make\ncar-9,Fiat\n';
    const uploaded = await http()
      .post(`${indexPath}/uploads`)
      .set(owner.auth)
      .send({ fileName: 'more.csv', sizeBytes: Buffer.byteLength(content) })
      .expect(201);
    api.storage.upload(uploaded.body.url, content);
    await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({
        uploadId: uploaded.body.uploadId,
        fields: [{ name: 'make', type: 'category', isPrimaryKey: false }],
      })
      .expect(202);
    await api.runWorker();

    const index = await getIndex();
    expect(index.fields.map((field: FieldDefinition) => field.name)).toEqual([
      'id',
      'price',
      'make',
    ]);
    expect(index.deletedFieldNames).toEqual([]);
    const all = await records();
    expect(all['car-1']).toEqual({ id: 'car-1', price: '12500' });
    expect(all['car-9']).toEqual({ id: 'car-9', make: 'Fiat' });
  });
});

describe('a field change that fails', () => {
  it('leaves the fields, the records and the storage as they were', async () => {
    await createIndexWithCars();
    const before = await getIndex();
    const db = api.app.get(DataSource);
    await db.query(
      `CREATE OR REPLACE FUNCTION indexes.fail_fields() RETURNS trigger AS $$
       BEGIN RAISE EXCEPTION 'boom'; END; $$ LANGUAGE plpgsql`,
    );
    await db.query(
      `CREATE CONSTRAINT TRIGGER fail_fields AFTER INSERT ON indexes.fields
       DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION indexes.fail_fields()`,
    );
    let queued: Awaited<ReturnType<typeof changeFields>> | undefined;
    try {
      queued = await changeFields(withType('price', 'number'));
      await api.runWorker();
    } finally {
      await db.query('DROP TRIGGER fail_fields ON indexes.fields');
      await db.query('DROP FUNCTION indexes.fail_fields()');
    }

    const job = await http().get(`${indexPath}/imports/${queued!.body.id}`).set(owner.auth);
    expect(job.body).toMatchObject({
      status: 'failed',
      failureReason: 'Something went wrong while importing. Try the import again',
    });
    const index = await getIndex();
    expect(index.fields).toEqual(CAR_FIELDS);
    expect(index.fieldsVersion).toBe(before.fieldsVersion);
    expect((await records())['car-1']).toMatchObject({ price: '12500' });
    const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
    const { body } = await api.app
      .get<Client>(OPENSEARCH)
      .cat.indices({ index: `${prefix}-records-${before.id}-*`, format: 'json' });
    const storages = (body as { index: string }[]).map((entry) => entry.index);
    expect(storages).toHaveLength(1);
    expect(storages[0]).not.toContain(queued!.body.id);
  });
});

describe('a field change that fails once', () => {
  it('starts again from the beginning and succeeds', async () => {
    await createIndexWithCars();
    const db = api.app.get(DataSource);
    await db.query('CREATE SEQUENCE indexes.fail_once');
    await db.query(
      `CREATE OR REPLACE FUNCTION indexes.fail_once() RETURNS trigger AS $$
       BEGIN IF nextval('indexes.fail_once') = 1 THEN RAISE EXCEPTION 'boom'; END IF;
       RETURN NEW; END; $$ LANGUAGE plpgsql`,
    );
    await db.query(
      `CREATE CONSTRAINT TRIGGER fail_once AFTER INSERT ON indexes.fields
       DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION indexes.fail_once()`,
    );
    let queued: Awaited<ReturnType<typeof changeFields>> | undefined;
    try {
      queued = await changeFields(withType('price', 'number'));
      await api.runWorker();
    } finally {
      await db.query('DROP TRIGGER fail_once ON indexes.fields');
      await db.query('DROP FUNCTION indexes.fail_once()');
      await db.query('DROP SEQUENCE indexes.fail_once');
    }

    const job = await http().get(`${indexPath}/imports/${queued!.body.id}`).set(owner.auth);
    expect(job.body).toMatchObject({
      status: 'succeeded',
      previousRecordCount: 3,
      updatedCount: 3,
      clearedValues: [{ field: 'price', count: 1 }],
    });
    expect((await getIndex()).fields).toEqual(withType('price', 'number'));
    expect((await records())['car-1']).toMatchObject({ price: 12500 });
    const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
    const { body } = await api.app
      .get<Client>(OPENSEARCH)
      .cat.indices({ index: `${prefix}-records-${(await getIndex()).id}-*`, format: 'json' });
    expect((body as { index: string }[]).map((entry) => entry.index)).toEqual([
      expect.stringContaining(queued!.body.id),
    ]);
  });
});
