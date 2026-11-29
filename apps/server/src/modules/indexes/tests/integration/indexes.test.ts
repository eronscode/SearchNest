import type { Client } from '@opensearch-project/opensearch';
import type { Redis } from 'ioredis';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { REDIS } from '@/platform/cache/redis.js';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import {
  resetAccounts,
  resetIndexesAndImports,
  startTestApi,
  type TestApi,
} from '@test/setup/api.js';
import { type SignedInOwner, signInOwnerWithWorkspace } from '@test/setup/members.js';

const CAR_FIELDS = [
  { name: 'id', type: 'text', isId: true },
  { name: 'make', type: 'category' },
  { name: 'price', type: 'number' },
  { name: 'automatic', type: 'boolean' },
];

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
    });
    const list = await http().get(indexes()).set(owner.auth).expect(200);
    expect(list.body.indexes.map((index: { id: string }) => index.id)).toEqual([created.body.id]);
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

describe('confirming fields', () => {
  it('saves the fields, creates the search index and marks the index ready', async () => {
    const { body } = await createIndex();

    const confirmed = await http()
      .put(`${indexes()}/${body.id}/fields`)
      .set(owner.auth)
      .send({ fields: CAR_FIELDS })
      .expect(200);

    expect(confirmed.body).toMatchObject({
      status: 'ready',
      fields: [
        { name: 'id', type: 'text', isId: true },
        { name: 'make', type: 'category', isId: false },
        { name: 'price', type: 'number', isId: false },
        { name: 'automatic', type: 'boolean', isId: false },
      ],
    });
    const mappings = await api.app
      .get<Client>(OPENSEARCH)
      .indices.getMapping({ index: `searchnest-test-records-${body.id}` });
    expect(Object.values(mappings.body)[0]?.mappings).toMatchObject({
      dynamic: 'false',
      properties: {
        make: { type: 'keyword' },
        price: { type: 'double' },
        automatic: { type: 'boolean' },
      },
    });
  });

  it('explains which fields are invalid', async () => {
    const { body } = await createIndex();

    const response = await http()
      .put(`${indexes()}/${body.id}/fields`)
      .set(owner.auth)
      .send({
        fields: [
          { name: 'price', type: 'number' },
          { name: 'Price', type: 'number' },
          { name: '_secret', type: 'text' },
        ],
      })
      .expect(422);

    expect(response.body.errors).toEqual([
      { pointer: '#/fields/1/name', detail: 'Another field has this name' },
      { pointer: '#/fields/2/name', detail: 'A field name cannot start with _' },
      { pointer: '#/fields', detail: 'Choose exactly one ID field' },
    ]);
  });

  it('can only be done once', async () => {
    const { body } = await createIndex();
    const confirm = () =>
      http().put(`${indexes()}/${body.id}/fields`).set(owner.auth).send({ fields: CAR_FIELDS });

    await confirm().expect(200);
    const again = await confirm().expect(409);
    expect(again.body.code).toBe('fields_already_confirmed');
  });
});
