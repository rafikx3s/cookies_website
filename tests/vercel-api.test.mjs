import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { createVercelHandler } from '../server/vercel-api.mjs';

function fixture() {
  const records = new Map();
  const store = {
    async readRecord(key) { return records.has(key) ? { value: structuredClone(records.get(key)) } : null; },
    async updateRecord(key, change) {
      const value = change(structuredClone(records.get(key) ?? null));
      records.set(key, structuredClone(value));
      return value;
    },
    async removeRecord(key) { records.delete(key); },
  };
  const salt = randomBytes(16).toString('hex');
  const env = {
    CRAVE_OWNER_PASSWORD_HASH: 'scrypt:' + salt + ':' + scryptSync('test-password-long', salt, 64).toString('hex'),
    CRAVE_SESSION_SECRET: randomBytes(32).toString('hex'),
  };
  const handler = createVercelHandler(store, env);
  async function request(path, method = 'GET', body, cookie, origin = 'https://shop.example') {
    const result = { headers: {} };
    const req = { url: path, method, body, headers: {
      host: 'shop.example', origin, 'content-type': 'application/json',
      'x-vercel-forwarded-for': '192.0.2.1', ...(cookie ? { cookie } : {}),
    } };
    const res = {
      setHeader(k, v) { result.headers[k.toLowerCase()] = v; },
      writeHead(status, headers) { result.status = status; Object.assign(result.headers, headers); },
      end(data) { result.body = JSON.parse(data); },
    };
    await handler(req, res);
    return result;
  }
  return { request, env };
}

test('owner login, catalog edits, conflicts, revocation and origin checks', async () => {
  const { request } = fixture();
  assert.equal((await request('/api/admin/orders')).status, 401);
  assert.equal((await request('/api/admin/login', 'POST', { password: 'test-password-long' }, null, 'https://evil.example')).status, 403);
  assert.equal((await request('/api/admin/login', 'POST', { password: 'wrong' })).status, 401);
  const login = await request('/api/admin/login', 'POST', { password: 'test-password-long' });
  assert.equal(login.status, 200);
  const cookie = login.headers['set-cookie'].split(';')[0];
  assert.match(login.headers['set-cookie'], /HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await request('/api/admin/session', 'GET', undefined, cookie)).body.authenticated, true);
  const catalog = (await request('/api/catalog')).body;
  const saved = await request('/api/admin/catalog', 'PUT', catalog, cookie);
  assert.equal(saved.status, 200);
  assert.equal(saved.body.revision, catalog.revision + 1);
  assert.equal((await request('/api/admin/catalog', 'PUT', catalog, cookie)).status, 409);
  assert.equal((await request('/api/admin/logout', 'POST', {}, cookie)).status, 200);
  assert.equal((await request('/api/admin/session', 'GET', undefined, cookie)).body.authenticated, false);
});

test('orders are priced on the server and status changes require an owner', async () => {
  const { request } = fixture();
  const catalog = (await request('/api/catalog')).body.catalog;
  const cookie = (await request('/api/admin/login', 'POST', { password: 'test-password-long' })).headers['set-cookie'].split(';')[0];
  const item = catalog.cookies[0];
  const order = await request('/api/orders', 'POST', {
    customer: { name: 'Test', phone: '0551234567', location: 'Test address' },
    items: [{ id: item.id, variant: item.defaultVariant, quantity: 2, price: 1 }],
  });
  assert.equal(order.status, 201);
  assert.equal(order.body.total, item.price * 2);
  assert.equal((await request('/api/admin/orders', 'PUT', { id: order.body.id, status: 'Delivered' })).status, 401);
  const updated = await request('/api/admin/orders', 'PUT', { id: order.body.id, status: 'Delivered' }, cookie);
  assert.equal(updated.body.orders[0].status, 'Delivered');
  assert.equal((await request('/api/admin/notifications')).status, 401);
  const alerts = await request('/api/admin/notifications', 'GET', undefined, cookie);
  assert.deepEqual(alerts.body.orders, [{ id: order.body.id, createdAt: updated.body.orders[0].createdAt }]);
});

test('login rate limits and missing configuration fail closed', async () => {
  const { request, env } = fixture();
  for (let i = 0; i < 8; i++) assert.equal((await request('/api/admin/login', 'POST', { password: 'wrong' })).status, 401);
  assert.equal((await request('/api/admin/login', 'POST', { password: 'test-password-long' })).status, 429);
  delete env.CRAVE_SESSION_SECRET;
  assert.equal((await request('/api/admin/session')).status, 503);
});
