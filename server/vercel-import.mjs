import fs from 'node:fs';
import path from 'node:path';
import { root } from './storage.mjs';
import { updateRecord } from './vercel-store.mjs';
import { validCatalog } from './api.mjs';

if (process.argv[2] !== '--confirm-production-import' || !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('Set BLOB_READ_WRITE_TOKEN for the intended private store, then run with --confirm-production-import.');
  process.exit(1);
}
const files = [];
for (const key of ['catalog.json', 'orders.json']) {
  const file = path.join(root, '.data', key);
  if (!fs.existsSync(file)) continue;
  const value = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (key === 'catalog.json' && (!Number.isSafeInteger(value.revision) ||
      value.priceVersion !== 5 || !validCatalog(value.catalog))) throw new Error('Invalid local catalog.');
  if (key === 'orders.json' && !Array.isArray(value)) throw new Error('Invalid local orders.');
  files.push({ key, value });
}
if (!files.length) throw new Error('No local catalog or orders found.');
for (const { key, value } of files) {
  await updateRecord(key, existing => {
    if (existing) throw new Error(key + ' already exists; import stopped without overwriting it.');
    return value;
  });
  console.log('Imported ' + key);
}
