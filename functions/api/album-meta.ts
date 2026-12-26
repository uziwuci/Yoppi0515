import { resolveAlbumMeta } from '../../functions-lib/albumMeta';
import type { Env } from '../../functions-lib/shared';

const FULL_CACHE_CONTROL = 'public, max-age=86400, s-maxage=86400';
const FALLBACK_CACHE_CONTROL = 'public, max-age=3600, s-maxage=3600';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request } = context;

  const cfCache =
    typeof caches !== 'undefined'
      ? (caches as unknown as { default?: Cache }).default
      : undefined;
  // Versioned cache key bypasses any previously cached null payload at the edge.
  const cacheKey = new Request(new URL('/api/album-meta?v=2', request.url).toString(), {
    method: 'GET',
  });

  if (cfCache) {
    try {
      const cached = await cfCache.match(cacheKey);
      if (cached) return cached;
    } catch {
      // Ignore cache read failures and fetch fresh metadata
    }
  }

  const { albums, fromLive } = await resolveAlbumMeta();
  const cacheControl = fromLive ? FULL_CACHE_CONTROL : FALLBACK_CACHE_CONTROL;

  const response = new Response(JSON.stringify({ ok: true, albums }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });

  if (cfCache) {
    const putPromise = cfCache.put(cacheKey, response.clone()).catch(() => {
      // Ignore cache write errors
    });
    if (typeof context.waitUntil === 'function') {
      context.waitUntil(putPromise);
    } else {
      await putPromise;
    }
  }

  return response;
};
