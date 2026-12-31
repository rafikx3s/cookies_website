import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, '.data');
const authFile = path.join(directory, 'owner.json');
const catalogFile = path.join(directory, 'catalog.json');
const ordersFile = path.join(directory, 'orders.json');
const seedFile = path.join(root, 'data', 'catalog-seed.json');

function writeJson(file, value) {
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporary = file + '.' + randomBytes(8).toString('hex') + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

export function setPassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) {
    throw new Error('Use a password between 12 and 256 characters.');
  }
  const salt = randomBytes(16).toString('hex');
  writeJson(authFile, { salt, hash: scryptSync(password, salt, 64).toString('hex') });
}

export function ensureOwner() {
  if (fs.existsSync(authFile)) return;
  const password = randomBytes(18).toString('base64url');
  setPassword(password);
  console.log('Crave owner password (shown once): ' + password);
}

export function verifyPassword(password) {
  if (typeof password !== 'string' || password.length > 256) return false;
  const { salt, hash } = JSON.parse(fs.readFileSync(authFile, 'utf8'));
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function ownerVersion() {
  return JSON.parse(fs.readFileSync(authFile, 'utf8')).salt;
}

export function readCatalog() {
  if (!fs.existsSync(catalogFile)) {
    writeJson(catalogFile, { revision: 1, priceVersion: 5, catalog: JSON.parse(fs.readFileSync(seedFile, 'utf8')) });
  }
  const saved = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
  if (!saved.priceVersion || saved.priceVersion < 2) {
    for (const items of Object.values(saved.catalog)) for (const item of items) {
      const convert = value => Math.round((Math.floor(value) * 10 + (value % 1)) * 100) / 100;
      item.price = convert(item.price);
      if (typeof item.previousPrice === 'number') item.previousPrice = convert(item.previousPrice);
      if (item.id === 'DOUBLE-CHOCO' && item.name === 'DaRK COOKIES') item.name = 'Dark Cookies';
    }
    saved.priceVersion = 2;
    saved.revision++;
    writeJson(catalogFile, saved);
  }
  if (saved.priceVersion < 3) {
    const convert = value => Math.round((value + (value % 1) * 9) * 100) / 100;
    for (const items of Object.values(saved.catalog)) for (const item of items) {
      item.price = convert(item.price);
      if (typeof item.previousPrice === 'number') item.previousPrice = convert(item.previousPrice);
    }
    saved.priceVersion = 3;
    saved.revision++;
    writeJson(catalogFile, saved);
  }
  if (saved.priceVersion < 4) {
    for (const items of Object.values(saved.catalog)) for (const item of items) {
      item.price = Math.round(item.price);
      if (typeof item.previousPrice === 'number') item.previousPrice = Math.round(item.previousPrice);
    }
    saved.priceVersion = 4;
    saved.revision++;
    writeJson(catalogFile, saved);
  }
  if (saved.priceVersion < 5) {
    const roundTo5 = value => Math.round(value / 5) * 5;
    for (const items of Object.values(saved.catalog)) for (const item of items) {
      item.price = roundTo5(item.price);
      if (typeof item.previousPrice === 'number') item.previousPrice = roundTo5(item.previousPrice);
    }
    saved.priceVersion = 5;
    saved.revision++;
    writeJson(catalogFile, saved);
  }
  const classic = saved.catalog.cookies.find(item => item.id === 'CLASIC');
  if (classic && classic.description === 'CLASIC.' && /\p{Script=Arabic}/u.test(classic.name)) {
    const template = JSON.parse(fs.readFileSync(seedFile, 'utf8')).cookies.find(item => item.id === 'CLASIC');
    for (const key of ['name', 'subtitle', 'description', 'details']) classic[key] = template[key];
    saved.revision++;
    writeJson(catalogFile, saved);
  }
  return saved;
}

export function saveCatalog(catalog, revision) {
  const current = readCatalog();
  if (current.revision !== revision) return null;
  const next = { revision: revision + 1, priceVersion: 5, catalog };
  writeJson(catalogFile, next);
  return next;
}

export function readOrders() {
  return fs.existsSync(ordersFile) ? JSON.parse(fs.readFileSync(ordersFile, 'utf8')) : [];
}

export function writeOrders(orders) {
  writeJson(ordersFile, orders);
}
