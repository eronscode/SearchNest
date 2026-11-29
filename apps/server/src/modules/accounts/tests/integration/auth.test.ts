import type { Redis } from 'ioredis';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { REDIS } from '@/platform/cache/redis.js';
import { resetAccounts, startTestApi, type TestApi } from '@test/setup/api.js';

const EMAIL = 'Owner@Example.com';
const PASSWORD = 'correct horse battery';

let api: TestApi;
const http = () => request(api.app.getHttpServer());

function lastLink(): string {
  const email = api.sentEmails().at(-1);
  const token = email?.text.match(/token=([^\s&\]]+)/)?.[1];
  if (!token) throw new Error('no verification link was sent');
  return decodeURIComponent(token);
}

function refreshCookie(response: request.Response): string {
  const cookies = ([] as string[]).concat(response.headers['set-cookie'] ?? []);
  const cookie = cookies.find((value) => value.startsWith('searchnest_refresh='));
  if (!cookie) throw new Error('no refresh cookie was set');
  return cookie.split(';')[0]!;
}

const signUp = (email = EMAIL, password = PASSWORD) =>
  http().post('/v1/auth/sign-up').send({ email, password });

async function signUpAndVerify(): Promise<void> {
  await signUp().expect(202);
  await http().post('/v1/auth/verify-email').send({ token: lastLink() }).expect(204);
}

async function logIn(): Promise<{ accessToken: string; cookie: string }> {
  const response = await http()
    .post('/v1/auth/log-in')
    .send({ email: EMAIL, password: PASSWORD })
    .expect(200);
  return { accessToken: response.body.accessToken, cookie: refreshCookie(response) };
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

describe('sign up', () => {
  it('sends a verification email and stores the email in lowercase', async () => {
    await signUp().expect(202);

    const [email] = api.sentEmails();
    expect(email).toMatchObject({ to: 'owner@example.com', subject: 'Verify your email' });
    expect(email!.html).toContain('Verify email');
    expect(email!.text).toContain('http://localhost:5173/verify-email?token=');
  });

  it('rejects an invalid email or a short password as problem details', async () => {
    const response = await signUp('nope', 'short')
      .expect(422)
      .expect('content-type', /application\/problem\+json/);

    expect(response.body).toMatchObject({
      type: 'https://searchnest.dev/problems/validation_failed',
      status: 422,
      code: 'validation_failed',
      instance: '/v1/auth/sign-up',
      errorId: expect.any(String),
    });
    expect(response.body.errors.map((error: { pointer: string }) => error.pointer)).toEqual([
      '#/email',
      '#/password',
    ]);
  });

  it('gives the same answer for an email that already has an account', async () => {
    await signUpAndVerify();
    api.emails.clear();

    await signUp(EMAIL, 'another password').expect(202);

    expect(api.sentEmails()).toMatchObject([
      { to: 'owner@example.com', subject: 'You already have an account' },
    ]);
  });

  it('sends a new verification link when an unverified email signs up again', async () => {
    await signUp().expect(202);
    const firstLink = lastLink();
    await signUp().expect(202);

    await http().post('/v1/auth/verify-email').send({ token: firstLink }).expect(400);
    await http().post('/v1/auth/verify-email').send({ token: lastLink() }).expect(204);
  });
});

describe('email verification', () => {
  it('works once', async () => {
    await signUp().expect(202);
    const token = lastLink();

    await http().post('/v1/auth/verify-email').send({ token }).expect(204);
    const again = await http().post('/v1/auth/verify-email').send({ token }).expect(400);
    expect(again.body.code).toBe('invalid_token');
  });

  it('can be sent again, without revealing whether the email has an account', async () => {
    await signUp().expect(202);
    api.emails.clear();

    await http().post('/v1/auth/verification-email').send({ email: EMAIL }).expect(202);
    await http()
      .post('/v1/auth/verification-email')
      .send({ email: 'nobody@example.com' })
      .expect(202);

    expect(api.sentEmails()).toMatchObject([{ to: 'owner@example.com' }]);
  });
});

describe('log in', () => {
  it('is refused until the email is verified, and sends a new link', async () => {
    await signUp().expect(202);
    const firstLink = lastLink();

    const response = await http()
      .post('/v1/auth/log-in')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(403);
    expect(response.body.code).toBe('email_not_verified');
    expect(api.sentEmails()).toHaveLength(2);

    const newLink = lastLink();
    await http().post('/v1/auth/verify-email').send({ token: firstLink }).expect(400);
    await http().post('/v1/auth/verify-email').send({ token: newLink }).expect(204);
    await logIn();
  });

  it('sends no link to an unverified email when the password is wrong', async () => {
    await signUp().expect(202);

    await http()
      .post('/v1/auth/log-in')
      .send({ email: EMAIL, password: 'wrong password' })
      .expect(401);
    expect(api.sentEmails()).toHaveLength(1);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await signUpAndVerify();

    const wrongPassword = await http()
      .post('/v1/auth/log-in')
      .send({ email: EMAIL, password: 'wrong password' })
      .expect(401);
    const unknownEmail = await http()
      .post('/v1/auth/log-in')
      .send({ email: 'nobody@example.com', password: PASSWORD })
      .expect(401);
    const withoutErrorId = (problem: Record<string, unknown>) => ({ ...problem, errorId: '' });
    expect(withoutErrorId(wrongPassword.body)).toEqual(withoutErrorId(unknownEmail.body));
    expect(wrongPassword.body.code).toBe('invalid_credentials');
  });

  it('returns an access token and sets an httpOnly refresh cookie for /v1/auth', async () => {
    await signUpAndVerify();

    const response = await http()
      .post('/v1/auth/log-in')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200);

    expect(response.body).toEqual({ accessToken: expect.any(String), expiresIn: 900 });
    const cookie = ([] as string[]).concat(response.headers['set-cookie'] ?? [])[0]!;
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Path=\/v1\/auth/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });

  it('is rate limited per email', async () => {
    await signUpAndVerify();
    for (let attempt = 0; attempt < 10; attempt++) {
      await http().post('/v1/auth/log-in').send({ email: EMAIL, password: 'wrong' }).expect(401);
    }
    const limited = await http()
      .post('/v1/auth/log-in')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(429);
    expect(limited.body).toMatchObject({
      code: 'rate_limited',
      title: 'Too many requests',
      detail: 'Too many attempts. Try again later.',
    });
  });
});

describe('sessions', () => {
  it('protects routes with the access token', async () => {
    await http().get('/v1/me').expect(401);
    await http().get('/v1/me').set('Authorization', 'Bearer not-a-token').expect(401);

    await signUpAndVerify();
    const { accessToken } = await logIn();
    const me = await http().get('/v1/me').set('Authorization', `Bearer ${accessToken}`).expect(200);
    expect(me.body).toMatchObject({
      email: 'owner@example.com',
      firstName: null,
      lastName: null,
      workspaces: [],
    });
  });

  it('rotates the refresh token on every refresh', async () => {
    await signUpAndVerify();
    const { cookie } = await logIn();

    const refreshed = await http().post('/v1/auth/refresh').set('Cookie', cookie).expect(200);
    expect(refreshed.body.accessToken).toEqual(expect.any(String));
    const next = refreshCookie(refreshed);
    expect(next).not.toEqual(cookie);

    await http().post('/v1/auth/refresh').set('Cookie', next).expect(200);
  });

  it('revokes the session when an old refresh token is used again', async () => {
    await signUpAndVerify();
    const { cookie } = await logIn();
    const next = refreshCookie(
      await http().post('/v1/auth/refresh').set('Cookie', cookie).expect(200),
    );

    const reused = await http().post('/v1/auth/refresh').set('Cookie', cookie).expect(401);
    expect(reused.body.code).toBe('invalid_session');
    await http().post('/v1/auth/refresh').set('Cookie', next).expect(401);
  });

  it('ends the session on log out', async () => {
    await signUpAndVerify();
    const { cookie } = await logIn();

    await http().post('/v1/auth/log-out').set('Cookie', cookie).expect(204);
    await http().post('/v1/auth/refresh').set('Cookie', cookie).expect(401);
  });
});

describe('onboarding', () => {
  it('saves the name and creates one workspace', async () => {
    await signUpAndVerify();
    const { accessToken } = await logIn();
    const auth = { Authorization: `Bearer ${accessToken}` };

    await http()
      .patch('/v1/me')
      .set(auth)
      .send({ firstName: 'Bob', lastName: 'Kessler' })
      .expect(204);
    const created = await http()
      .post('/v1/workspaces')
      .set(auth)
      .send({ name: "Bob's Cars" })
      .expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      name: "Bob's Cars",
      joinedAt: expect.any(String),
      role: 'owner',
      permissions: expect.arrayContaining(['workspace:delete', 'members:invite']),
    });

    const second = await http()
      .post('/v1/workspaces')
      .set(auth)
      .send({ name: 'Another' })
      .expect(409);
    expect(second.body.code).toBe('workspace_limit_reached');

    const me = await http().get('/v1/me').set(auth).expect(200);
    expect(me.body).toMatchObject({
      firstName: 'Bob',
      lastName: 'Kessler',
      workspaces: [
        { id: created.body.id, name: "Bob's Cars", role: 'owner', joinedAt: expect.any(String) },
      ],
    });
    expect(me.body.workspaces[0].permissions).toHaveLength(14);
  });
});

describe('password reset', () => {
  const NEW_PASSWORD = 'a brand new password';
  const requestReset = (email = EMAIL) =>
    http().post('/v1/auth/password-reset').send({ email }).expect(202);
  const resetPassword = (token: string, password = NEW_PASSWORD) =>
    http().post('/v1/auth/reset-password').send({ token, password });

  it('sends nothing for an unknown email, with the same answer', async () => {
    await requestReset('nobody@example.com');

    expect(api.sentEmails()).toEqual([]);
  });

  it('changes the password, signs out every session and works once', async () => {
    await signUpAndVerify();
    const { cookie } = await logIn();
    api.emails.clear();

    await requestReset();
    expect(api.sentEmails()).toMatchObject([{ subject: 'Reset your password' }]);
    const token = lastLink();
    await resetPassword(token).expect(204);

    expect(api.sentEmails().at(-1)).toMatchObject({ subject: 'Your password was changed' });
    await http().post('/v1/auth/refresh').set('Cookie', cookie).expect(401);
    await http().post('/v1/auth/log-in').send({ email: EMAIL, password: PASSWORD }).expect(401);
    await http().post('/v1/auth/log-in').send({ email: EMAIL, password: NEW_PASSWORD }).expect(200);
    await resetPassword(token, 'yet another password').expect(400);
  });

  it('verifies the email, since the link proves the Member owns it', async () => {
    await signUp().expect(202);
    api.emails.clear();

    await requestReset();
    await resetPassword(lastLink()).expect(204);

    await http().post('/v1/auth/log-in').send({ email: EMAIL, password: NEW_PASSWORD }).expect(200);
  });

  it('rejects a short password before using the link', async () => {
    await signUpAndVerify();
    await requestReset();
    const token = lastLink();

    const response = await resetPassword(token, 'short').expect(422);
    expect(response.body.errors.map((error: { pointer: string }) => error.pointer)).toEqual([
      '#/password',
    ]);
    await resetPassword(token).expect(204);
  });
});
