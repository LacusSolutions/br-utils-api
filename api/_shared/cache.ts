interface CacheEntry {
  body: string;
  expiresAt: number;
  headers: Array<[string, string]>;
  status: number;
}

export const CACHE_MAX_ENTRIES = 500;

export const CACHE_TTL_MS = 5 * 60 * 1000;

const cache = new Map<string, CacheEntry>();

function buildCacheKey(request: Request): string {
  const { pathname, searchParams } = new URL(request.url);

  // Sort query parameters so equivalent URLs share a cache entry. The sort is
  // stable, so repeated keys keep their original order and first-value
  // semantics used by URLSearchParams.get.
  const sortedParams = [...searchParams.entries()].sort(([left], [right]) => {
    if (left < right) {
      return -1;
    }

    return left > right ? 1 : 0;
  });

  const query = new URLSearchParams(sortedParams).toString();

  return query ? `${pathname}?${query}` : pathname;
}

function deleteOldestEntry(): void {
  const oldestKey = cache.keys().next().value;

  if (oldestKey !== undefined) {
    cache.delete(oldestKey);
  }
}

export function getCachedResponse(request: Request): Response | undefined {
  const key = buildCacheKey(request);
  const entry = cache.get(key);

  if (!entry) {
    return undefined;
  }

  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);

    return undefined;
  }

  // Refresh insertion order to keep the most recently used entries.
  cache.delete(key);
  cache.set(key, entry);

  return new Response(entry.body, {
    headers: entry.headers,
    status: entry.status,
  });
}

export async function storeCachedResponse(request: Request, response: Response): Promise<Response> {
  const body = await response.clone().text();
  const key = buildCacheKey(request);

  cache.delete(key);

  if (cache.size >= CACHE_MAX_ENTRIES) {
    deleteOldestEntry();
  }

  cache.set(key, {
    body,
    expiresAt: Date.now() + CACHE_TTL_MS,
    headers: [...response.headers.entries()],
    status: response.status,
  });

  return response;
}

export async function cachedResponse(
  request: Request,
  produce: () => Promise<Response> | Response,
): Promise<Response> {
  const cached = getCachedResponse(request);

  if (cached) {
    return cached;
  }

  const response = await produce();

  if (response.status !== 200) {
    return response;
  }

  return storeCachedResponse(request, response);
}
