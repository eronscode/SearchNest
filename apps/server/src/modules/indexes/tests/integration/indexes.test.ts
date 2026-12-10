import type { Redis } from 'ioredis';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { REDIS } from '@/platform/cache/redis.js';
import {
  resetAccounts,
  resetIndexesAndImports,
  startTestApi,
  type TestApi,
} from '@test/setup/api.js';
import { type SignedInOwner, signInOwnerWithWorkspace } from '@test/setup/members.js';

let api: TestApi;
let owner: SignedInOwner;
const http = () => request(api.app.getHttpServer());
const indexes = () => `/v1/workspaces/${owner.workspaceId}/indexes`;

const createIndex = (name = 'Cars') =>
  http().post(indexes()).set(owner.auth).send({ name }).expect(201);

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

describe('creating an index', () => {
  it('starts setting up, with no fields and no records', async () => {
    const created = await createIndex();

    expect(created.body).toEqual({
      id: expect.any(String),
      name: 'Cars',
      status: 'setting_up',
      recordCount: 0,
      recordsUpdatedAt: null,
      createdAt: expect.any(String),
      fields: [],
      fieldsVersion: 1,
      deletedFieldNames: [],
    });
    const list = await http().get(indexes()).set(owner.auth).expect(200);
    expect(list.body.indexes.map((index: { id: string }) => index.id)).toEqual([created.body.id]);
  });

  it('lists the newest index first', async () => {
    const first = await createIndex('Cars');
    const second = await createIndex('Bikes');

    const list = await http().get(indexes()).set(owner.auth).expect(200);

    expect(list.body.indexes.map((index: { id: string }) => index.id)).toEqual([
      second.body.id,
      first.body.id,
    ]);
  });

  it('refuses a name already used in the workspace, ignoring case', async () => {
    await createIndex('Cars');

    const response = await http()
      .post(indexes())
      .set(owner.auth)
      .send({ name: 'cars' })
      .expect(409);
    expect(response.body.code).toBe('index_name_taken');
  });

  it('can be renamed', async () => {
    const { body } = await createIndex();

    await http()
      .patch(`${indexes()}/${body.id}`)
      .set(owner.auth)
      .send({ name: 'Vans' })
      .expect(204);
    const index = await http().get(`${indexes()}/${body.id}`).set(owner.auth).expect(200);
    expect(index.body.name).toBe('Vans');
  });

  it('answers 404 for an unknown or malformed index id', async () => {
    const unknown = await http()
      .get(`${indexes()}/00000000-0000-4000-8000-000000000000`)
      .set(owner.auth)
      .expect(404);
    expect(unknown.body.code).toBe('index_not_found');
    await http().get(`${indexes()}/not-an-id`).set(owner.auth).expect(404);
  });

  it('needs a member of the workspace', async () => {
    await http().get(indexes()).expect(401);
    await http()
      .get('/v1/workspaces/00000000-0000-4000-8000-000000000000/indexes')
      .set(owner.auth)
      .expect(404);
  });
});
