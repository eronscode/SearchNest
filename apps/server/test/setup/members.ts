import request from 'supertest';
import { DataSource } from 'typeorm';
import type { TestApi } from './api.js';

export type SignedInOwner = { auth: { Authorization: string }; workspaceId: string };

export async function signInOwnerWithWorkspace(
  api: TestApi,
  email = 'owner@example.com',
): Promise<SignedInOwner> {
  const http = () => request(api.app.getHttpServer());
  const password = 'correct horse battery';
  await http().post('/v1/auth/sign-up').send({ email, password }).expect(202);
  const link = api
    .sentEmails()
    .at(-1)
    ?.text.match(/token=([^\s&\]]+)/)?.[1];
  if (!link) throw new Error('no verification link was sent');
  await http()
    .post('/v1/auth/verify-email')
    .send({ token: decodeURIComponent(link) })
    .expect(204);
  const session = await http().post('/v1/auth/log-in').send({ email, password }).expect(200);
  const auth = { Authorization: `Bearer ${session.body.accessToken}` };
  const workspace = await http()
    .post('/v1/workspaces')
    .set(auth)
    .send({ name: "Bob's Cars" })
    .expect(201);
  return { auth, workspaceId: workspace.body.id };
}

export async function signInMemberWithRole(
  api: TestApi,
  workspaceId: string,
  role: string,
  email = `${role}@example.com`,
): Promise<{ auth: { Authorization: string } }> {
  const http = () => request(api.app.getHttpServer());
  const password = 'correct horse battery';
  await http().post('/v1/auth/sign-up').send({ email, password }).expect(202);
  const token = api
    .sentEmails()
    .at(-1)
    ?.text.match(/token=([^\s&\]]+)/)?.[1];
  if (!token) throw new Error('no verification link was sent');
  await http()
    .post('/v1/auth/verify-email')
    .send({ token: decodeURIComponent(token) })
    .expect(204);
  const session = await http().post('/v1/auth/log-in').send({ email, password }).expect(200);
  const auth = { Authorization: `Bearer ${session.body.accessToken}` };
  const me = await http().get('/v1/me').set(auth).expect(200);
  await api.app.get(DataSource).query(
    `INSERT INTO accounts.workspace_members (workspace_id, member_id, role_id)
     SELECT $1, $2, id FROM accounts.roles WHERE key = $3 AND workspace_id IS NULL`,
    [workspaceId, me.body.id, role],
  );
  return { auth };
}
