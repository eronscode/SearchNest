import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApi, type TestApi } from '@test/setup/api.js';

let api: TestApi;
const http = () => request(api.app.getHttpServer());

beforeAll(async () => {
  api = await startTestApi();
});

afterAll(() => api.app.close());

describe('error responses (RFC 9457 problem details)', () => {
  it('answers an unknown route with a problem', async () => {
    const response = await http()
      .get('/v1/nowhere')
      .expect(404)
      .expect('content-type', /application\/problem\+json/);
    expect(response.body).toMatchObject({
      status: 404,
      code: 'not_found',
      instance: '/v1/nowhere',
    });
  });

  it('answers malformed JSON with 400', async () => {
    const response = await http()
      .post('/v1/auth/log-in')
      .set('content-type', 'application/json')
      .send('{"email":')
      .expect(400)
      .expect('content-type', /application\/problem\+json/);
    expect(response.body).toMatchObject({ status: 400, code: 'malformed_request' });
  });

  it('answers a body over 1 MiB with 413', async () => {
    const response = await http()
      .post('/v1/auth/log-in')
      .set('content-type', 'application/json')
      .send(JSON.stringify({ email: 'a'.repeat(1024 * 1024 + 10) }))
      .expect(413);
    expect(response.body).toMatchObject({ status: 413, code: 'payload_too_large' });
  });
});
