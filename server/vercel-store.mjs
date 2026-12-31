import { get, put, del, BlobPreconditionFailedError } from '@vercel/blob';

const prefix = 'crave-private/v1/';
const options = { access: 'private', addRandomSuffix: false, contentType: 'application/json' };

export async function readRecord(key) {
  const result = await get(prefix + key, { access: 'private', useCache: false });
  if (!result) return null;
  if (result.statusCode !== 200) throw new Error('Unexpected storage response');
  return { value: await new Response(result.stream).json(), etag: result.blob.etag };
}

// The callback may run again after a concurrent update. Keep it free of side effects.
export async function updateRecord(key, change, extraOptions = {}) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const current = await readRecord(key);
    const value = change(current?.value ?? null);
    try {
      await put(prefix + key, JSON.stringify(value), {
        ...options, ...extraOptions,
        ...(current ? { allowOverwrite: true, ifMatch: current.etag } : { allowOverwrite: false }),
      });
      return value;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) continue;
      // Creation can race with another invocation. Retry only if the record now exists.
      if (!current && await readRecord(key)) continue;
      throw error;
    }
  }
  throw new Error('Storage update contention');
}

export async function removeRecord(key) {
  await del(prefix + key);
}
