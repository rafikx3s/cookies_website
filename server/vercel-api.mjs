import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import seed from '../data/catalog-seed.json' with { type: 'json' };
import { makeOrder, validCatalog, readBody } from './api.mjs';
import { notificationOrders } from './order-notifications.mjs';
import * as blobStore from './vercel-store.mjs';

const sessionSeconds = 8 * 60 * 60;
const windowMs = 10 * 60 * 1000;
const cookieName = '__Host-crave_owner';
const statuses = ['Working', 'Delivered', 'Canceled', 'Returned'];
const initialCatalog = () => ({ revision: 1, priceVersion: 5, catalog: structuredClone(seed) });
const digest = value => createHash('sha256').update(value).digest('hex');

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function config(env) {
  const hash = env.CRAVE_OWNER_PASSWORD_HASH || '';
  const secret = env.CRAVE_SESSION_SECRET || '';
  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash) || secret.length < 32) {
    fail(503, 'Owner security is not configured.');
  }
  const [, salt, key] = hash.split(':');
  return { salt, key, secret, version: digest(hash + ':' + secret) };
}

function passwordMatches(password, settings) {
  if (typeof password !== 'string' || password.length > 256) return false;
  const actual = scryptSync(password, settings.salt, 64);
  return timingSafeEqual(actual, Buffer.from(settings.key, 'hex'));
}

function cookieValue(req) {
  const match = (req.headers.cookie || '').split(';').map(s => s.trim())
    .find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return match && /^[a-f0-9]{64}$/.test(match) ? match : null;
}
function setCookie(res, token, seconds) {
  res.setHeader('Set-Cookie', cookieName + '=' + token +
    '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + seconds);
}
function sessionKey(token) { return 'sessions/' + digest(token) + '.json'; }

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(data));
}

async function bodyOf(req) {
  let body;
  try {
    body = req.body;
    if (typeof body === 'string') body = JSON.parse(body);
    if (body === undefined) body = await readBody(req);
    if (Buffer.byteLength(JSON.stringify(body) || '') > 1024 * 1024) throw new Error();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch { fail(400, 'Invalid JSON request.'); }
  return body;
}

function checkOrigin(req) {
  if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) {
    fail(415, 'JSON required.');
  }
  try {
    const origin = new URL(req.headers.origin);
    if (origin.protocol !== 'https:' || origin.host !== req.headers.host) throw new Error();
  } catch { fail(403, 'Invalid origin.'); }
}

async function limited(req, kind, settings, store) {
  // Vercel overwrites this header at its network boundary.
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const id = createHmac('sha256', settings.secret).update(kind + ':' + ip).digest('hex');
  const now = Date.now();
  const limit = kind === 'login' ? 8 : 20;
  await store.updateRecord('security/limits.json', current => {
    const entries = Object.fromEntries(Object.entries(current || {}).filter(([, v]) => v.until > now));
    const entry = entries[id];
    if (entry && entry.count >= limit) fail(429, 'Too many requests. Try again in 10 minutes.');
    if (!entry && Object.keys(entries).length >= 5000) fail(429, 'Please try again later.');
    entries[id] = { count: (entry?.count || 0) + 1, until: entry?.until || now + windowMs };
    return entries;
  });
}

export function createVercelHandler(store = blobStore, env = process.env) {
  async function authenticated(req, settings) {
    const token = cookieValue(req);
    if (!token) return false;
    const record = await store.readRecord(sessionKey(token));
    return Boolean(record && record.value.expires > Date.now() && record.value.version === settings.version);
  }
  async function catalog() {
    return (await store.readRecord('catalog.json'))?.value || initialCatalog();
  }
  return async (req, res) => {
    try {
      const pathname = new URL(req.url, 'https://localhost').pathname;
      if (req.method === 'GET' && pathname === '/api/catalog') return send(res, 200, await catalog());
      if (req.method === 'GET' && pathname === '/api/admin/session') {
        return send(res, 200, { authenticated: await authenticated(req, config(env)) });
      }
      if (req.method === 'GET' && pathname === '/api/admin/notifications') {
        if (!await authenticated(req, config(env))) fail(401, 'Please sign in again.');
        const orders = (await store.readRecord('orders.json'))?.value || [];
        return send(res, 200, { orders: notificationOrders(orders) });
      }
      if (req.method === 'GET' && pathname === '/api/admin/orders') {
        if (!await authenticated(req, config(env))) fail(401, 'Please sign in again.');
        return send(res, 200, { orders: (await store.readRecord('orders.json'))?.value || [] });
      }
      const allowed = {
        '/api/admin/login': 'POST', '/api/admin/logout': 'POST',
        '/api/admin/catalog': 'PUT', '/api/admin/orders': 'PUT', '/api/orders': 'POST',
      };
      if (!allowed[pathname] || req.method !== allowed[pathname]) fail(404, 'Not found.');
      checkOrigin(req);
      const settings = config(env);
      if (pathname === '/api/admin/login') {
        await limited(req, 'login', settings, store);
        const { password } = await bodyOf(req);
        if (!passwordMatches(password, settings)) fail(401, 'Incorrect password.');
        const token = randomBytes(32).toString('hex');
        await store.updateRecord(sessionKey(token), () => ({
          expires: Date.now() + sessionSeconds * 1000, version: settings.version,
        }), { ttlDays: 1 });
        setCookie(res, token, sessionSeconds);
        return send(res, 200, { authenticated: true });
      }
      if (pathname === '/api/orders') {
        await limited(req, 'order', settings, store);
        const body = await bodyOf(req);
        const order = makeOrder(body, (await catalog()).catalog);
        if (!order) fail(400, 'Order details or menu prices have changed. Please review your box.');
        await store.updateRecord('orders.json', orders => [order, ...(orders || [])]);
        return send(res, 201, { id: order.id, total: order.total });
      }
      if (!await authenticated(req, settings)) fail(401, 'Please sign in again.');
      if (pathname === '/api/admin/logout') {
        await store.removeRecord(sessionKey(cookieValue(req)));
        setCookie(res, '', 0);
        return send(res, 200, { authenticated: false });
      }
      if (pathname === '/api/admin/catalog') {
        const { catalog: value, revision } = await bodyOf(req);
        if (!Number.isSafeInteger(revision) || !validCatalog(value)) fail(400, 'Invalid catalog data.');
        const saved = await store.updateRecord('catalog.json', current => {
          const previous = current || initialCatalog();
          if (previous.revision !== revision) fail(409, 'Catalog changed in another session. Reload before saving.');
          return { revision: revision + 1, priceVersion: 5, catalog: value };
        });
        return send(res, 200, saved);
      }
      if (pathname === '/api/admin/orders') {
        const { id, status } = await bodyOf(req);
        if (typeof id !== 'string' || !statuses.includes(status)) fail(400, 'Invalid order status.');
        const orders = await store.updateRecord('orders.json', current => {
          if (!current?.some(order => order.id === id)) fail(404, 'Order not found.');
          return current.map(order => order.id === id ? { ...order, status } : order);
        });
        return send(res, 200, { orders });
      }
      fail(404, 'Not found.');
    } catch (error) {
      if (error instanceof HttpError) return send(res, error.status, { error: error.message });
      console.error('Crave API failed:', error.name || 'Error');
      if (!res.headersSent) return send(res, 503, { error: 'The service is temporarily unavailable.' });
    }
  };
}
