import type { Client } from '@opensearch-project/opensearch';
import type { Redis } from 'ioredis';
import { CommandBus } from '@nestjs/cqrs';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { OutboxRelay, WritesConsumer } from '@/modules/imports/index.js';
import { DefineFieldsCommand } from '@/modules/indexes/index.js';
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

const CAR_FIELDS = [
  { name: 'id', type: 'text' as const, isPrimaryKey: true },
  { name: 'make', type: 'category' as const, isPrimaryKey: false },
  { name: 'price', type: 'number' as const, isPrimaryKey: false },
  { name: 'automatic', type: 'boolean' as const, isPrimaryKey: false },
];

const CARS_CSV = [
  'id,make,price,automatic,farbe',
  'car-1,Volkswagen,12500,yes,rot',
  'car-2,Toyota,call us,no,blau',
  'car-3,Toyota,9900',
  'car-4,"Mercedes, Benz",21000,TRUE,schwarz',
  'car-1,Volkswagen,11900,yes,rot',
  '',
].join('\n');

let api: TestApi;
let owner: SignedInOwner;
let indexPath: string;
let indexId: string;
const http = () => request(api.app.getHttpServer());

async function createIndex(withFields = true): Promise<void> {
  const created = await http()
    .post(`/v1/workspaces/${owner.workspaceId}/indexes`)
    .set(owner.auth)
    .send({ name: 'Cars' })
    .expect(201);
  indexId = created.body.id;
  indexPath = `/v1/workspaces/${owner.workspaceId}/indexes/${indexId}`;
  if (!withFields) return;
  await api.app
    .get(CommandBus)
    .execute(new DefineFieldsCommand(owner.workspaceId, indexId, CAR_FIELDS));
}

async function upload(fileName: string, content: string): Promise<string> {
  const response = await http()
    .post(`${indexPath}/uploads`)
    .set(owner.auth)
    .send({ fileName, sizeBytes: Buffer.byteLength(content) })
    .expect(201);
  api.storage.upload(response.body.url, content);
  return response.body.uploadId;
}

async function importFile(fileName: string, content: string, beforeWorker?: () => void) {
  const uploadId = await upload(fileName, content);
  const started = await http()
    .post(`${indexPath}/imports`)
    .set(owner.auth)
    .send({ uploadId })
    .expect(202);
  beforeWorker?.();
  await api.runWorker();
  return http().get(`${indexPath}/imports/${started.body.id}`).set(owner.auth).expect(200);
}

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.app.close());

beforeEach(async () => {
  await resetAccounts(api);
  await resetIndexesAndImports(api);
  await api.app.get<Redis>(REDIS).flushdb();
  api.emails.clear();
  owner = await signInOwnerWithWorkspace(api);
});

describe('uploads', () => {
  it('hands out an upload URL for a CSV or JSON file', async () => {
    await createIndex(false);

    const response = await http()
      .post(`${indexPath}/uploads`)
      .set(owner.auth)
      .send({ fileName: 'cars.csv', sizeBytes: 120 })
      .expect(201);

    expect(response.body).toEqual({
      uploadId: expect.any(String),
      url: expect.stringContaining('https://storage.test/upload/'),
      method: 'PUT',
      headers: { 'Content-Type': 'text/csv' },
      expiresAt: expect.any(String),
    });
  });

  it('refuses other file types and files over the size limit', async () => {
    await createIndex(false);

    const response = await http()
      .post(`${indexPath}/uploads`)
      .set(owner.auth)
      .send({ fileName: 'cars.xlsx', sizeBytes: 2 * 1024 * 1024 })
      .expect(422);

    expect(response.body.errors).toEqual([
      { pointer: '#/fileName', detail: 'Upload a CSV or JSON file' },
      { pointer: '#/sizeBytes', detail: 'The file is larger than 1 MB' },
    ]);
  });
});

describe('starting an import', () => {
  it('waits until the index has fields', async () => {
    await createIndex(false);
    const uploadId = await upload('cars.csv', CARS_CSV);

    const response = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId })
      .expect(409);
    expect(response.body.code).toBe('index_not_ready');
  });

  it('waits until the file is uploaded', async () => {
    await createIndex();
    const response = await http()
      .post(`${indexPath}/uploads`)
      .set(owner.auth)
      .send({ fileName: 'cars.csv', sizeBytes: 10 })
      .expect(201);

    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: response.body.uploadId })
      .expect(409);
    expect(started.body.code).toBe('upload_incomplete');
  });

  it('queues the import in the index message group, once for each upload', async () => {
    await createIndex();
    const uploadId = await upload('cars.csv', CARS_CSV);

    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId })
      .expect(202);
    expect(started.body).toMatchObject({ status: 'queued', fileName: 'cars.csv', progress: 0 });

    const again = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId })
      .expect(202);
    expect(again.body.id).toBe(started.body.id);

    await api.app.get(OutboxRelay).relayOnce();
    expect(api.writes.sent()).toEqual([
      {
        body: JSON.stringify({ type: 'import', importId: started.body.id }),
        options: { groupId: indexId, deduplicationId: started.body.id },
        receiveCount: 0,
      },
    ]);
  });

  it('says who started the import, by name or else by email', async () => {
    await createIndex();
    const first = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: await upload('cars.csv', CARS_CSV) })
      .expect(202);
    expect(first.body.createdBy).toMatchObject({ name: 'owner@example.com' });

    await http()
      .patch('/v1/me')
      .set(owner.auth)
      .send({ firstName: 'Bob', lastName: 'Kessler' })
      .expect(204);
    const list = await http().get(`${indexPath}/imports`).set(owner.auth).expect(200);
    expect(list.body.imports[0].createdBy).toEqual({
      id: first.body.createdBy.id,
      name: 'Bob Kessler',
    });
  });

  it('queues the imports of one index one at a time, so they reach the queue in order', async () => {
    await createIndex();
    const uploadId = await upload('cars.csv', CARS_CSV);
    const runner = api.app.get(DataSource).createQueryRunner();
    await runner.startTransaction();
    await runner.query('SELECT pg_advisory_xact_lock(4243002, hashtext($1))', [indexId]);

    let answered = false;
    const starting = http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId })
      .then((response) => {
        answered = true;
        return response;
      });
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(answered).toBe(false);

    await runner.commitTransaction();
    await runner.release();
    expect((await starting).status).toBe(202);
  });
});

describe('fields that come with an import', () => {
  const search = () => api.app.get<Client>(OPENSEARCH);
  const searchIndexName = () =>
    `${api.app.get<Config>(CONFIG).opensearchIndexPrefix}-records-${indexId}`;
  const start = (uploadId: string, fields?: unknown) =>
    http().post(`${indexPath}/imports`).set(owner.auth).send({ uploadId, fields });

  it('defines the fields of a new index and creates its search index in the worker', async () => {
    await createIndex(false);
    const uploadId = await upload('cars.csv', CARS_CSV);

    const started = await start(uploadId, CAR_FIELDS).expect(202);
    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body).toMatchObject({ status: 'ready', fields: CAR_FIELDS });

    await api.runWorker();
    const mappings = await search().indices.getMapping({ index: searchIndexName() });
    expect(Object.values(mappings.body)[0]?.mappings).toMatchObject({
      dynamic: 'false',
      properties: { make: { type: 'keyword' }, price: { type: 'double' } },
    });
    const done = await http().get(`${indexPath}/imports/${started.body.id}`).set(owner.auth);
    expect(done.body).toMatchObject({ status: 'succeeded', createdCount: 2, updatedCount: 1 });
  });

  it('saves nothing when the fields are invalid', async () => {
    await createIndex(false);
    const uploadId = await upload('cars.csv', CARS_CSV);

    const response = await start(uploadId, [
      { name: 'price', type: 'number' },
      { name: 'Price', type: 'number' },
      { name: '_secret', type: 'text' },
    ]).expect(422);

    expect(response.body.errors).toEqual([
      { pointer: '#/fields/1/name', detail: 'Another field has this name' },
      { pointer: '#/fields/2/name', detail: 'A field name cannot start with _' },
      { pointer: '#/fields', detail: 'Choose exactly one primary key' },
    ]);
    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body).toMatchObject({ status: 'setting_up', fields: [] });
    const list = await http().get(`${indexPath}/imports`).set(owner.auth).expect(200);
    expect(list.body.imports).toEqual([]);
    await start(uploadId, CAR_FIELDS).expect(202);
  });

  it('returns the same import when the same request is sent again', async () => {
    await createIndex(false);
    const uploadId = await upload('cars.csv', CARS_CSV);

    const first = await start(uploadId, CAR_FIELDS).expect(202);
    const again = await start(uploadId, CAR_FIELDS).expect(202);
    expect(again.body.id).toBe(first.body.id);
  });

  it('adds new fields to a ready index, leaving them empty on older records', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const uploadId = await upload(
      'more.json',
      JSON.stringify([{ id: 'car-9', make: 'Kia', price: 8000, farbe: 'grün', extra: 'x' }]),
    );

    await start(uploadId, [{ name: 'farbe', type: 'category', isPrimaryKey: false }]).expect(202);
    await api.runWorker();
    await search().indices.refresh({ index: searchIndexName() });

    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body.fields.map((field: { name: string }) => field.name)).toEqual([
      'id',
      'make',
      'price',
      'automatic',
      'farbe',
    ]);
    const added = await search().get({ index: searchIndexName(), id: 'car-9' });
    expect(added.body._source).toEqual({ id: 'car-9', make: 'Kia', price: 8000, farbe: 'grün' });
    const older = await search().get({ index: searchIndexName(), id: 'car-4' });
    expect(older.body._source).not.toHaveProperty('farbe');
  });

  it('accepts known fields sent again with other letter case', async () => {
    await createIndex();
    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({
        uploadId: await upload('cars.csv', CARS_CSV),
        fields: [
          { name: 'PRICE', type: 'number', isPrimaryKey: false },
          { name: 'id', type: 'text', isPrimaryKey: false },
        ],
      })
      .expect(202);
    expect(started.body.status).toBe('queued');
  });

  it('returns the first import when a retry sends other fields', async () => {
    await createIndex();
    const uploadId = await upload('cars.csv', CARS_CSV);
    const first = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId })
      .expect(202);

    const retry = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId, fields: [{ name: 'extra', type: 'text', isPrimaryKey: false }] })
      .expect(202);

    expect(retry.body.id).toBe(first.body.id);
    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body.fields).toHaveLength(4);
  });

  it('refuses to change the type of a field and saves nothing', async () => {
    await createIndex();
    const uploadId = await upload('cars.csv', CARS_CSV);

    const response = await start(uploadId, [
      { name: 'price', type: 'text', isPrimaryKey: false },
    ]).expect(409);
    expect(response.body.code).toBe('field_type_changed');
    const list = await http().get(`${indexPath}/imports`).set(owner.auth).expect(200);
    expect(list.body.imports).toEqual([]);
  });
});

describe('processing a CSV import', () => {
  it('converts values, rejects only the rows it cannot convert and counts the rest', async () => {
    await createIndex();

    const { body } = await importFile('cars.csv', CARS_CSV);

    expect(body).toMatchObject({
      status: 'succeeded',
      progress: 1,
      receivedCount: 5,
      createdCount: 2,
      updatedCount: 1,
      rejectedCount: 2,
      hasRejectedFile: true,
      failureReason: null,
    });
    expect(body.conversions).toEqual(
      expect.arrayContaining([
        { field: 'price', count: 3 },
        { field: 'automatic', count: 3 },
      ]),
    );
    expect(body.rejections).toEqual([
      { field: 'price', reason: 'Is not a number', count: 1 },
      { field: null, reason: 'Has 3 values, but the header has 5', count: 1 },
    ]);

    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body).toMatchObject({ recordCount: 2, recordsUpdatedAt: expect.any(String) });

    const stored = await api.app
      .get<Client>(OPENSEARCH)
      .get({ index: `searchnest-test-records-${indexId}`, id: 'car-1' });
    expect(stored.body._source).toEqual({
      id: 'car-1',
      make: 'Volkswagen',
      price: 11900,
      automatic: true,
    });
  });

  it('shows a preview of the rejected rows and a download with the reasons', async () => {
    await createIndex();
    const { body } = await importFile('cars.csv', CARS_CSV);

    const preview = await http()
      .get(`${indexPath}/imports/${body.id}/rejected-records`)
      .set(owner.auth)
      .expect(200);
    expect(preview.body).toEqual({
      rejectedRecords: [
        {
          rowNumber: 3,
          recordId: 'car-2',
          field: 'price',
          value: 'call us',
          reason: 'Is not a number',
        },
        {
          rowNumber: 4,
          recordId: null,
          field: null,
          value: null,
          reason: 'Has 3 values, but the header has 5',
        },
      ],
      page: 1,
      pageSize: 50,
      previewCount: 2,
      totalCount: 2,
    });

    const file = await http()
      .get(`${indexPath}/imports/${body.id}/rejected-file`)
      .set(owner.auth)
      .expect(200);
    const key = decodeURIComponent(file.body.url.replace('https://storage.test/download/', ''));
    expect(api.storage.text(key)).toBe(
      [
        'id,make,price,automatic,farbe,_row,_reason',
        'car-2,Toyota,call us,no,blau,3,Is not a number',
        'car-3,Toyota,9900,,,4,"Has 3 values, but the header has 5"',
        '',
      ].join('\n'),
    );

    api.storage.remove(key);
    const gone = await http()
      .get(`${indexPath}/imports/${body.id}/rejected-file`)
      .set(owner.auth)
      .expect(410);
    expect(gone.body.code).toBe('rejected_file_unavailable');
  });

  it('tries again when something goes wrong, and fails the import after the last try', async () => {
    await createIndex();
    const retried = await importFile('cars.csv', CARS_CSV, () => api.storage.failNextReads(2));
    expect(retried.body).toMatchObject({ status: 'succeeded', createdCount: 2 });

    const failed = await importFile('cars.csv', CARS_CSV, () => api.storage.failNextReads(5));
    expect(failed.body).toMatchObject({
      status: 'failed',
      failureReason: 'Something went wrong while importing. Try the import again',
    });
    expect(api.writes.sent()).toEqual([]);
  });

  it('does nothing when the same message arrives again', async () => {
    await createIndex();
    const { body } = await importFile('cars.csv', CARS_CSV);

    await api.writes.send(JSON.stringify({ type: 'import', importId: body.id }));
    await api.runWorker();

    const again = await http().get(`${indexPath}/imports/${body.id}`).set(owner.auth).expect(200);
    expect(again.body).toMatchObject({ createdCount: 2, updatedCount: 1, rejectedCount: 2 });
  });
});

describe('processing a JSON import', () => {
  it('imports an array of records', async () => {
    await createIndex();

    const { body } = await importFile(
      'cars.json',
      JSON.stringify([
        { id: 'car-1', make: 'Volkswagen', price: 12500, automatic: true },
        { id: 7, make: ['Toyota'], price: '9900' },
        'not a record',
      ]),
    );

    expect(body).toMatchObject({
      status: 'succeeded',
      createdCount: 2,
      rejectedCount: 1,
      rejections: [{ field: null, reason: 'Is not a record (an object with fields)', count: 1 }],
    });
  });

  it('fails the whole import when the file is not a JSON array', async () => {
    await createIndex();

    const { body } = await importFile('cars.json', '{"id": "car-1"}');

    expect(body).toMatchObject({
      status: 'failed',
      failureReason: 'The file must be a JSON array of records',
      createdCount: 0,
    });
  });
});

describe('browsing records', () => {
  it('pages through every record with a cursor, sorted by ID', async () => {
    await createIndex();
    const rows = Array.from(
      { length: 150 },
      (_, n) => `car-${String(n).padStart(3, '0')},Fiat,${1000 + n},yes`,
    );
    await importFile('many.csv', ['id,make,price,automatic', ...rows, ''].join('\n'));

    const first = await http().get(`${indexPath}/records`).set(owner.auth).expect(200);
    expect(first.body.total).toBe(150);
    expect(first.body.records).toHaveLength(100);
    expect(first.body.records[0]).toEqual({
      id: 'car-000',
      values: { id: 'car-000', make: 'Fiat', price: 1000, automatic: true },
    });

    const second = await http()
      .get(`${indexPath}/records`)
      .query({ after: first.body.next })
      .set(owner.auth)
      .expect(200);
    expect(second.body.records).toHaveLength(50);
    expect(second.body.records[0].id).toBe('car-100');
    expect(second.body.next).toBeNull();
  });

  it('searches the records and lets Viewers read them', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const viewer = await signInMemberWithRole(api, owner.workspaceId, 'viewer');

    const found = await http()
      .get(`${indexPath}/records`)
      .query({ q: 'car-4' })
      .set(viewer.auth)
      .expect(200);

    expect(found.body.total).toBeGreaterThanOrEqual(1);
    expect(found.body.records[0].id).toBe('car-4');
    const byCategory = await http()
      .get(`${indexPath}/records`)
      .query({ q: 'Volkswagen' })
      .set(viewer.auth)
      .expect(200);
    expect(byCategory.body.records.map((record: { id: string }) => record.id)).toEqual(['car-1']);
  });

  it('has no records while the index is setting up, and 404 for another workspace', async () => {
    await createIndex(false);

    const empty = await http().get(`${indexPath}/records`).set(owner.auth).expect(200);
    expect(empty.body).toEqual({ records: [], total: 0, next: null });
    const stranger = await signInOwnerWithWorkspace(api, 'stranger@example.com');
    await http().get(`${indexPath}/records`).set(stranger.auth).expect(404);
  });
});

describe('latest imports', () => {
  it('lists the latest import of every index', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const { body: latest } = await importFile('more-cars.csv', 'id,make\ncar-9,Fiat\n');

    const response = await http()
      .get(`/v1/workspaces/${owner.workspaceId}/imports/latest`)
      .set(owner.auth)
      .expect(200);
    expect(response.body.imports).toEqual([expect.objectContaining({ id: latest.id, indexId })]);

    const list = await http().get(`${indexPath}/imports`).set(owner.auth).expect(200);
    expect(list.body.imports).toHaveLength(2);
  });
});

describe('changing all the records of an index', () => {
  const recordCount = async () =>
    (await http().get(indexPath).set(owner.auth).expect(200)).body.recordCount as number;

  async function replaceWith(fileName: string, content: string) {
    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: await upload(fileName, content), replace: true })
      .expect(202);
    expect(started.body).toMatchObject({ kind: 'import', replace: true });
    await api.runWorker();
    return http().get(`${indexPath}/imports/${started.body.id}`).set(owner.auth).expect(200);
  }

  const storagesOfIndex = async () => {
    const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
    const { body } = await api.app
      .get<Client>(OPENSEARCH)
      .cat.indices({ index: `${prefix}-records-${indexId}-*`, format: 'json' });
    return (body as { index: string }[]).map((entry) => entry.index);
  };

  it('replaces every record with the records of a new file', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const before = await recordCount();

    const { body } = await replaceWith('new-cars.csv', 'id,make\ncar-9,Fiat\n');

    expect(body).toMatchObject({ status: 'succeeded', previousRecordCount: before });
    expect(await recordCount()).toBe(1);
    expect(await storagesOfIndex()).toHaveLength(1);
  });

  it('keeps the old records when the new file cannot be imported', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const before = await recordCount();

    const { body } = await replaceWith('bad-cars.csv', 'id,price\ncar-9,call us\n');

    expect(body).toMatchObject({
      status: 'failed',
      failureReason: 'No records could be imported, so the old records were kept',
    });
    expect(await recordCount()).toBe(before);
    expect(await storagesOfIndex()).toHaveLength(1);
  });

  it('deletes all records but keeps the fields', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const before = await recordCount();

    const queued = await http().delete(`${indexPath}/records`).set(owner.auth).expect(202);
    expect(queued.body).toMatchObject({ kind: 'delete_records', status: 'queued' });
    await api.runWorker();

    const job = await http().get(`${indexPath}/imports/${queued.body.id}`).set(owner.auth);
    expect(job.body).toMatchObject({ status: 'succeeded', previousRecordCount: before });
    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body).toMatchObject({ status: 'ready', recordCount: 0 });
    expect(index.body.fields).toHaveLength(4);
  });

  it('starts over at once and removes the records in the background', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: await upload('more-cars.csv', CARS_CSV) })
      .expect(202);

    const queued = await http().delete(`${indexPath}/fields`).set(owner.auth).expect(202);
    expect(queued.body.kind).toBe('start_over');
    const reset = await http().get(indexPath).set(owner.auth).expect(200);
    expect(reset.body).toMatchObject({ status: 'setting_up', fields: [] });
    await api.runWorker();

    const imported = await http().get(`${indexPath}/imports/${started.body.id}`).set(owner.auth);
    expect(imported.body.status).toBe('failed');
    const index = await http().get(indexPath).set(owner.auth).expect(200);
    expect(index.body).toMatchObject({ status: 'setting_up', recordCount: 0, fields: [] });
    expect(await storagesOfIndex()).toEqual([]);
  });

  it('only deletes records or starts over once the index has fields', async () => {
    await createIndex(false);

    const records = await http().delete(`${indexPath}/records`).set(owner.auth).expect(409);
    expect(records.body.code).toBe('index_not_ready');
    await http().delete(`${indexPath}/fields`).set(owner.auth).expect(409);
  });

  it('deletes an index at once, then its records, imports and files in the background', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);

    await http().delete(indexPath).set(owner.auth).expect(204);
    await http().get(indexPath).set(owner.auth).expect(404);
    const list = await http()
      .get(`/v1/workspaces/${owner.workspaceId}/indexes`)
      .set(owner.auth)
      .expect(200);
    expect(list.body.indexes).toEqual([]);
    await http()
      .post(`/v1/workspaces/${owner.workspaceId}/indexes`)
      .set(owner.auth)
      .send({ name: 'Cars' })
      .expect(201);

    await api.runWorker();

    expect(await storagesOfIndex()).toEqual([]);
    expect(api.storage.keys().filter((key) => key.includes(indexId))).toEqual([]);
    const [{ count }] = await api.app
      .get(DataSource)
      .query('SELECT count(*)::int AS count FROM imports.imports WHERE index_id = $1', [indexId]);
    expect(count).toBe(0);
  });

  it('accepts a first import right after starting over', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    await http().delete(`${indexPath}/fields`).set(owner.auth).expect(202);

    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({
        uploadId: await upload('new-cars.csv', 'id,make\ncar-9,Fiat\n'),
        fields: [
          { name: 'id', type: 'text', isPrimaryKey: true },
          { name: 'make', type: 'text', isPrimaryKey: false },
        ],
      })
      .expect(202);
    await api.runWorker();

    const imported = await http().get(`${indexPath}/imports/${started.body.id}`).set(owner.auth);
    expect(imported.body).toMatchObject({ status: 'succeeded', createdCount: 1 });
    expect(await recordCount()).toBe(1);
  });

  it('keeps the new records when the import fails after the swap', async () => {
    await createIndex();
    await importFile('cars.csv', CARS_CSV);
    const relay = api.app.get(OutboxRelay);
    const consumer = api.app.get(WritesConsumer);
    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: await upload('new-cars.csv', 'id,make\ncar-9,Fiat\n'), replace: true })
      .expect(202);
    await relay.relayOnce();
    const db = api.app.get(DataSource);
    await db.query(
      `CREATE OR REPLACE FUNCTION imports.fail_finish() RETURNS trigger AS $$
       BEGIN IF NEW.status = 'succeeded' THEN RAISE EXCEPTION 'boom'; END IF; RETURN NEW; END;
       $$ LANGUAGE plpgsql`,
    );
    await db.query(
      `CREATE TRIGGER fail_finish BEFORE UPDATE ON imports.imports
       FOR EACH ROW EXECUTE FUNCTION imports.fail_finish()`,
    );
    try {
      await consumer.processOnce(0).catch(() => undefined);
    } finally {
      await db.query('DROP TRIGGER fail_finish ON imports.imports');
      await db.query('DROP FUNCTION imports.fail_finish()');
    }

    await api.app.get<Client>(OPENSEARCH).indices.refresh({ index: '_all' });
    expect(await recordCount()).toBe(1);
    expect(await storagesOfIndex()).toEqual([expect.stringContaining(started.body.id)]);
  });

  it('lets only Members who manage indexes delete or start over', async () => {
    await createIndex();
    const viewer = await signInMemberWithRole(api, owner.workspaceId, 'viewer');

    for (const path of [`${indexPath}/records`, `${indexPath}/fields`, indexPath]) {
      const response = await http().delete(path).set(viewer.auth).expect(403);
      expect(response.body.code).toBe('permission_denied');
    }
  });

  it('fails an import queued before its index was deleted', async () => {
    await createIndex();
    const started = await http()
      .post(`${indexPath}/imports`)
      .set(owner.auth)
      .send({ uploadId: await upload('cars.csv', CARS_CSV) })
      .expect(202);
    await http().delete(indexPath).set(owner.auth).expect(204);

    await api.app.get(OutboxRelay).relayOnce();
    await api.app.get(WritesConsumer).processOnce(0);

    const [row] = await api.app
      .get(DataSource)
      .query('SELECT status, failure_reason FROM imports.imports WHERE id = $1', [started.body.id]);
    expect(row).toEqual({
      status: 'failed',
      failure_reason: 'The index was deleted or its fields were reset',
    });
  });
});
