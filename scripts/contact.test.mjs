import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import contact from '../api/contact.js';

test('only a verified contact request returns the private PDF', async t => {
  process.env.TURNSTILE_SECRET_KEY = 'test';
  process.env.CONTACT_EMAIL = 'test@example.org';
  const valid = { success: true, hostname: 'www.ruchir.dev', action: 'contact' };
  let result;
  t.mock.method(globalThis, 'fetch', async () => Response.json(result));
  async function request(method, token, expected, extra = {}) {
    const response = {
      setHeader(key, value) { this[key] = value; },
      status(code) { this.code = code; return this; },
      end(value) { this.body = value; },
      json(value) { this.body = value; },
    };
    await contact({ method, ...extra, body: { token } }, response);
    assert.equal(response.code, expected);
    assert.equal(response['Cache-Control'], 'private, no-store');
    if (expected !== 200) assert.equal(response.body, undefined);
    return response;
  }
  await request('GET', '', 405);
  await request('POST', '', 400);
  for (const change of [{ success: false }, { hostname: 'other.example' }, { action: 'other' }]) {
    result = { ...valid, ...change };
    await request('POST', 'token', 403);
  }
  result = valid;
  const verified = await request('POST', 'token', 200);
  assert.deepEqual(verified.body, { email: process.env.CONTACT_EMAIL });
  const cookie = verified['Set-Cookie'].split(';')[0];
  const resume = (cookie, expected) => request('GET', '', expected, {
    query: { resume: '1' }, headers: { cookie },
  });
  assert.equal((await resume('', 303)).Location, '/resume-check/');
  await resume(cookie + '0', 303);
  const pdf = await resume(cookie, 200);
  assert.equal(pdf['Content-Type'], 'application/pdf');
  assert.deepEqual(pdf.body, await readFile('resume/verified.pdf'));
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 601000);
  await resume(cookie, 303);
});
