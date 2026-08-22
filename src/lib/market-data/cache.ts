/**
 * Small in-memory TTL cache. Lives for the lifetime of the server process /
 * serverless instance. Good enough to protect the upstream provider from
 * repeated identical calls; not a shared cache.
 */
type Entry<T> = { value: T; expires: number };

const store = new Map<string, Entry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = store.get(key) as Entry<T> | undefined;
  if (hit && hit.expires > now) return hit.value;

  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const p = fn()
    .then((value) => {
      store.set(key, { value, expires: Date.now() + ttlMs });
      if (store.size > 500) {
        // Drop expired entries opportunistically.
        for (const [k, v] of store) if (v.expires <= Date.now()) store.delete(k);
      }
      return value;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

export const TTL = {
  quote: 60 * 1000,
  history: 15 * 60 * 1000,
  search: 60 * 60 * 1000,
  context: 10 * 60 * 1000,
};
