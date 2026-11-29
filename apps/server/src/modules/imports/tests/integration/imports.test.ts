import type { Client } from '@opensearch-project/opensearch';
import type { Redis } from 'ioredis';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { OutboxRelay } from '@/modules/imports/index.js';
import { REDIS } from '@/platform/cache/redis.js';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import {
  resetAccounts,
  resetIndexesAndImports,
  startTestApi,
  type TestApi,
} from '@test/setup/api.js';
import { type SignedInOwner, signInOwnerWithWorkspace } from '@test/setup/members.js';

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

async function createIndex(confirm = true): Promise<void> {
  const created = await http()
    .post(`/v1/workspaces/${owner.workspaceId}/indexes`)
    .set(owner.auth)
    .send({ name: 'Cars' })
    .expect(201);
  indexId = created.body.id;
  indexPath = `/v1/workspaces/${owner.workspaceId}/indexes/${indexId}`;
  if (!confirm) return;
  await http()
    .put(`${indexPath}/fields`)
    .set(owner.auth)
    .send({
      fields: [
        { name: 'id', type: 'text', isId: true },
        { name: 'make', type: 'category' },
        { name: 'price', type: 'number' },
        { name: 'automatic', type: 'boolean' },
      ],
    })
    .expect(200);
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
  it('waits until the fields are confirmed', async () => {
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

  it('queues the import in the index message group, and uses each upload once', async () => {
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
      .expect(409);
    expect(again.body.code).toBe('upload_already_used');

    await api.app.get(OutboxRelay).relayOnce();
    expect(api.writes.sent()).toEqual([
      {
        body: JSON.stringify({ type: 'import', importId: started.body.id }),
        options: { groupId: indexId, deduplicationId: started.body.id },
        receiveCount: 0,
      },
    ]);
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
      farbe: 'rot',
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
