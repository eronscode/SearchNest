import type { Redis } from 'ioredis';
import { BUILT_IN_ROLES } from '@searchnest/authorization';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { REDIS } from '@/platform/cache/redis.js';
import { resetAccounts, startTestApi, type TestApi } from '@test/setup/api.js';

let api: TestApi;
const http = () => request(api.app.getHttpServer());
const db = () => api.app.get(DataSource);

async function memberWithToken(
  email: string,
): Promise<{ id: string; auth: { Authorization: string } }> {
  await http()
    .post('/v1/auth/sign-up')
    .send({ email, password: 'correct horse battery' })
    .expect(202);
  const token = decodeURIComponent(
    api
      .sentEmails()
      .at(-1)!
      .text.match(/token=([^\s&\]]+)/)![1]!,
  );
  await http().post('/v1/auth/verify-email').send({ token }).expect(204);
  const logIn = await http()
    .post('/v1/auth/log-in')
    .send({ email, password: 'correct horse battery' })
    .expect(200);
  const me = await http().get('/v1/me').set('Authorization', `Bearer ${logIn.body.accessToken}`);
  return { id: me.body.id, auth: { Authorization: `Bearer ${logIn.body.accessToken}` } };
}

async function addToWorkspace(
  workspaceId: string,
  memberId: string,
  roleKey: string,
): Promise<void> {
  await db().query(
    `INSERT INTO accounts.workspace_members (workspace_id, member_id, role_id)
     SELECT $1, $2, id FROM accounts.roles WHERE key = $3 AND workspace_id IS NULL`,
    [workspaceId, memberId, roleKey],
  );
}

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.app.close());

beforeEach(async () => {
  await resetAccounts(api);
  await api.app.get<Redis>(REDIS).flushdb();
  api.emails.clear();
});

describe('built-in roles', () => {
  it('match the definitions in @searchnest/authorization', async () => {
    const rows = await db().query<{ key: string; name: string; permissions: string[] }[]>(
      `SELECT role.key, role.name, array_agg(grant_.permission ORDER BY grant_.permission) AS permissions
       FROM accounts.roles role
       JOIN accounts.role_permissions grant_ ON grant_.role_id = role.id
       WHERE role.workspace_id IS NULL
       GROUP BY role.key, role.name`,
    );
    const inDatabase = Object.fromEntries(
      rows.map((row) => [row.key, { name: row.name, permissions: row.permissions }]),
    );
    const inPackage = Object.fromEntries(
      Object.entries(BUILT_IN_ROLES).map(([key, role]) => [
        key,
        { name: role.name, permissions: [...role.permissions].sort() },
      ]),
    );

    expect(inDatabase).toEqual(inPackage);
  });
});

describe('workspace access', () => {
  let owner: Awaited<ReturnType<typeof memberWithToken>>;
  let workspaceId: string;

  beforeEach(async () => {
    owner = await memberWithToken('owner@example.com');
    const created = await http()
      .post('/v1/workspaces')
      .set(owner.auth)
      .send({ name: "Bob's Cars" })
      .expect(201);
    workspaceId = created.body.id;
  });

  it('lets the owner read and rename the workspace', async () => {
    await http()
      .patch(`/v1/workspaces/${workspaceId}`)
      .set(owner.auth)
      .send({ name: 'Bob Cars Ltd' })
      .expect(204);

    const workspace = await http().get(`/v1/workspaces/${workspaceId}`).set(owner.auth).expect(200);
    expect(workspace.body).toMatchObject({ name: 'Bob Cars Ltd', role: 'owner' });
  });

  it('lets a viewer read the workspace but not rename it', async () => {
    const viewer = await memberWithToken('viewer@example.com');
    await addToWorkspace(workspaceId, viewer.id, 'viewer');

    const workspace = await http()
      .get(`/v1/workspaces/${workspaceId}`)
      .set(viewer.auth)
      .expect(200);
    expect(workspace.body).toMatchObject({
      role: 'viewer',
      permissions: [...BUILT_IN_ROLES.viewer.permissions].sort(),
    });

    const rename = await http()
      .patch(`/v1/workspaces/${workspaceId}`)
      .set(viewer.auth)
      .send({ name: 'Mine now' })
      .expect(403);
    expect(rename.body.code).toBe('permission_denied');
  });

  it('hides the workspace from Members who are not in it', async () => {
    const stranger = await memberWithToken('stranger@example.com');

    const response = await http()
      .get(`/v1/workspaces/${workspaceId}`)
      .set(stranger.auth)
      .expect(404);
    expect(response.body.code).toBe('workspace_not_found');
    await http().get('/v1/workspaces/not-a-uuid').set(stranger.auth).expect(404);
  });

  it('still lets an invited Member create their own workspace', async () => {
    const editor = await memberWithToken('editor@example.com');
    await addToWorkspace(workspaceId, editor.id, 'editor');

    await http().post('/v1/workspaces').set(editor.auth).send({ name: 'Own' }).expect(201);
    const me = await http().get('/v1/me').set(editor.auth).expect(200);
    expect(me.body.workspaces.map((workspace: { role: string }) => workspace.role)).toEqual([
      'editor',
      'owner',
    ]);
  });
});
