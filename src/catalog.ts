import seed from '../data/catalog-seed.json';

export type Group = 'cookies' | 'doughs' | 'chocolates' | 'toppings';
export type Catalog = Record<Group, any[]>;
export type CatalogResponse = { revision: number; catalog: Catalog };
export const initialCatalog: Catalog = seed;
export const groups: Group[] = ['cookies', 'doughs', 'chocolates', 'toppings'];
export function formatPrice(value: number): string {
  const amount = Number(value).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  return amount + ' DA';
}
const cacheKey = 'crave-public-catalog-v3';

export function cachedCatalog(): Catalog {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (saved && groups.every(group => Array.isArray(saved[group])) &&
        saved.cookies.every((item: any) => item && typeof item.price === 'number' && Array.isArray(item.variants))) return saved;
  } catch { /* Storage may be unavailable or contain an outdated value. */ }
  return initialCatalog;
}

export function cacheCatalog(catalog: Catalog) {
  try { localStorage.setItem(cacheKey, JSON.stringify(catalog)); } catch { /* Storage is optional. */ }
}

export async function api<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Unable to connect to the catalog server.');
  return data as T;
}
