import { getDb } from '@/lib/mongodb';
import { slugify } from '@/lib/urls';

const CACHE_TTL_MS = 5 * 60 * 1000;
const cached = new Map<string, { at: number; values: string[] }>();

async function distinctValues(collection: string, field: string): Promise<string[]> {
  const key = `${collection}.${field}`;
  const hit = cached.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.values;

  const db = await getDb();
  const values = (await db.collection(collection).distinct(field)).filter(Boolean).map(String);
  cached.set(key, { at: Date.now(), values });
  return values;
}

/**
 * All stored spellings that share a URL slug, e.g. "asus" -> ["ASUS", "Asus"].
 * An empty list means no product uses it.
 */
export async function findProductValues(field: 'brand' | 'sellerName', slug: string): Promise<string[]> {
  return (await distinctValues('products', field)).filter((value) => slugify(value) === slug);
}

/** Name of a registered supplier, for suppliers that have no products yet */
export async function findSupplierName(slug: string): Promise<string | null> {
  return (await distinctValues('sellers', 'name')).find((name) => slugify(name) === slug) || null;
}
