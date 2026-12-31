import { randomBytes, randomUUID } from 'node:crypto';
import { notificationOrders } from './order-notifications.mjs';
import { ensureOwner, verifyPassword, ownerVersion, readCatalog, saveCatalog, readOrders, writeOrders } from './storage.mjs';

const sessions = new Map();
const attempts = new Map();
const lifetime = 8 * 60 * 60 * 1000;
const cookieName = 'crave_owner';
const groups = ['cookies', 'doughs', 'chocolates', 'toppings'];
const hex = /^#[0-9a-f]{6}$/i;
const orderStatuses = ['Working', 'Delivered', 'Canceled', 'Returned'];
const orderAttempts = new Map();

export function makeOrder(body, catalog = readCatalog().catalog) {
  const customer = body?.customer;
  const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const name = clean(customer?.name, 120);
  const phone = clean(customer?.phone, 40).replace(/[\s\-().]/g, '');
  const location = clean(customer?.location, 300);
  const details = clean(customer?.details, 1000);
  if (!name || !location || !/^(?:0|\+213|00213)[567]\d{8}$/.test(phone) ||
      !Array.isArray(body?.items) || !body.items.length || body.items.length > 100) return null;
  const items = [];
  for (const entry of body.items) {
    if (!entry || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 100) return null;
    if (entry.custom) {
      const dough = catalog.doughs.find(x => x.id === entry.custom.dough);
      const chocolate = catalog.chocolates.find(x => x.id === entry.custom.chocolate);
      const ids = entry.custom.toppings;
      if (!dough || !chocolate || !Array.isArray(ids) || ids.length > 50 || new Set(ids).size !== ids.length) return null;
      const toppings = ids.map(id => catalog.toppings.find(x => x.id === id));
      if (toppings.some(x => !x)) return null;
      items.push({ name: 'Custom ' + dough.name, variant: [chocolate.name, ...toppings.map(x => x.name)].join(', '),
        quantity: entry.quantity, price: Math.round((dough.price + chocolate.price + toppings.reduce((sum, x) => sum + x.price, 0)) * 100) / 100 });
    } else {
      const cookie = catalog.cookies.find(x => x.id === entry.id);
      if (!cookie || !cookie.variants.includes(entry.variant)) return null;
      items.push({ name: cookie.subtitle || cookie.name, variant: entry.variant, quantity: entry.quantity, price: cookie.price });
    }
  }
  const total = Math.round(items.reduce((sum, x) => sum + x.price * x.quantity, 0) * 100) / 100;
  return { id: randomUUID(), createdAt: new Date().toISOString(), status: 'Working',
    customer: { name, phone, location, details }, items, total };
}

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}

function token(req) {
  return (req.headers.cookie || '').split(';').map(x => x.trim())
    .find(x => x.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
}

function authenticated(req) {
  const key = token(req);
  const session = sessions.get(key);
  if (!session || session.expires <= Date.now() || session.ownerVersion !== ownerVersion()) {
    if (key) sessions.delete(key);
    return false;
  }
  return true;
}

function cookie(req, value, age) {
  const secure = process.env.CRAVE_SECURE_COOKIE === '1' || Boolean(req.socket.encrypted);
  return cookieName + '=' + value + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + age + (secure ? '; Secure' : '');
}

export function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 1024 * 1024) { reject(new Error('Request too large')); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

export function validCatalog(catalog) {
  if (!catalog || typeof catalog !== 'object') return false;
  for (const group of groups) {
    const items = catalog[group];
    if (!Array.isArray(items) || items.length > 250) return false;
    const ids = new Set();
    for (const item of items) {
      if (!item || typeof item.id !== 'string' || !/^[a-z0-9_-]{1,100}$/i.test(item.id) || ids.has(item.id)) return false;
      ids.add(item.id);
      if (typeof item.name !== 'string' || !item.name.trim() || item.name.length > 200) return false;
      if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0) return false;
      for (const [key, value] of Object.entries(item)) {
        if (typeof value === 'string' && value.length > 2000) return false;
        if (/Color$|Fill$|Highlight$|Shadow$/.test(key) && (typeof value !== 'string' || !hex.test(value)) && key !== 'shadowColor') return false;
      }
      if (group === 'cookies') {
        if (!Array.isArray(item.variants) || !item.variants.length || item.variants.length > 30 ||
            item.variants.some(v => typeof v !== 'string' || !v.trim() || v.length > 80) ||
            !item.variants.includes(item.defaultVariant)) return false;
        if (item.previousPrice != null && (typeof item.previousPrice !== 'number' || !Number.isFinite(item.previousPrice) || item.previousPrice < 0)) return false;
        if (!item.visualConfig || typeof item.visualConfig !== 'object') return false;
        for (const color of Object.values(item.visualConfig)) if (color != null && (typeof color !== 'string' || !hex.test(color))) return false;
      }
      if (item.image && !/^(https:\/\/|\/(?!\/))/.test(item.image)) return false;
      if (item.thumbnail && !/^(https:\/\/|\/(?!\/))/.test(item.thumbnail)) return false;
    }
  }
  return true;
}

export function createApi() {
  ensureOwner();
  readCatalog();
  return async (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    // Never expose owner credentials or mutable storage through the dev file server.
    let decoded;
    try { decoded = decodeURIComponent(pathname).replaceAll('\\', '/'); }
    catch { return send(res, 400, { error: 'Invalid URL' }); }
    if (decoded.toLowerCase().split('/').some(part => part === '.data' || part === 'owner.json')) return send(res, 404, { error: 'Not found' });
    if (!pathname.startsWith('/api/')) return next();
    try {
      if (req.method === 'GET' && pathname === '/api/catalog') return send(res, 200, readCatalog());
      if (req.method === 'GET' && pathname === '/api/admin/session') return send(res, 200, { authenticated: authenticated(req) });
      if (req.method === 'GET' && pathname === '/api/admin/notifications') {
        if (!authenticated(req)) return send(res, 401, { error: 'Please sign in again.' });
        return send(res, 200, { orders: notificationOrders(readOrders()) });
      }
      if (req.method === 'GET' && pathname === '/api/admin/orders') {
        if (!authenticated(req)) return send(res, 401, { error: 'Please sign in again.' });
        return send(res, 200, { orders: readOrders() });
      }
      if (!['POST', 'PUT'].includes(req.method)) return send(res, 404, { error: 'Not found' });
      // JSON and same-origin requests prevent cross-site form submissions.
      const origin = req.headers.origin;
      if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Invalid origin' });
      if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, { error: 'JSON required' });
      if (pathname === '/api/orders' && req.method === 'POST') {
        const ip = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const rate = orderAttempts.get(ip);
        if (rate && rate.until > now && rate.count >= 20) return send(res, 429, { error: 'Too many orders. Please try again later.' });
        const order = makeOrder(await readBody(req));
        if (!order) return send(res, 400, { error: 'Order details or menu prices have changed. Please review your box.' });
        orderAttempts.set(ip, { count: rate && rate.until > now ? rate.count + 1 : 1, until: rate && rate.until > now ? rate.until : now + 600000 });
        const orders = readOrders();
        orders.unshift(order);
        writeOrders(orders);
        return send(res, 201, { id: order.id, total: order.total });
      }
      if (pathname === '/api/admin/login' && req.method === 'POST') {
        const ip = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const entry = attempts.get(ip);
        if (entry && entry.until > now && entry.count >= 8) return send(res, 429, { error: 'Too many attempts. Try again in 10 minutes.' });
        const { password } = await readBody(req);
        if (!verifyPassword(password)) {
          attempts.set(ip, { count: entry && entry.until > now ? entry.count + 1 : 1, until: entry && entry.until > now ? entry.until : now + 600000 });
          return send(res, 401, { error: 'Incorrect password.' });
        }
        attempts.delete(ip);
        const key = randomBytes(32).toString('hex');
        for (const [id, session] of sessions) if (session.expires <= now) sessions.delete(id);
        sessions.set(key, { expires: now + lifetime, ownerVersion: ownerVersion() });
        res.setHeader('Set-Cookie', cookie(req, key, lifetime / 1000));
        return send(res, 200, { authenticated: true });
      }
      if (!authenticated(req)) return send(res, 401, { error: 'Please sign in again.' });
      if (pathname === '/api/admin/orders' && req.method === 'PUT') {
        const { id, status } = await readBody(req);
        if (!orderStatuses.includes(status)) return send(res, 400, { error: 'Invalid order status.' });
        const orders = readOrders();
        const order = orders.find(x => x.id === id);
        if (!order) return send(res, 404, { error: 'Order not found.' });
        order.status = status;
        writeOrders(orders);
        return send(res, 200, { orders });
      }
      if (pathname === '/api/admin/logout' && req.method === 'POST') {
        sessions.delete(token(req));
        res.setHeader('Set-Cookie', cookie(req, '', 0));
        return send(res, 200, { authenticated: false });
      }
      if (pathname === '/api/admin/catalog' && req.method === 'PUT') {
        const { catalog, revision } = await readBody(req);
        if (!Number.isSafeInteger(revision) || !validCatalog(catalog)) return send(res, 400, { error: 'Invalid catalog data.' });
        const saved = saveCatalog(catalog, revision);
        if (!saved) return send(res, 409, { error: 'Catalog changed in another session. Reload before saving.' });
        return send(res, 200, saved);
      }
      return send(res, 404, { error: 'Not found' });
    } catch (error) {
      console.error('Catalog API:', error.message);
      if (!res.headersSent) send(res, 400, { error: 'Unable to process request.' });
    }
  };
}
