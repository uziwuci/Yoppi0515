import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import {
  checkOrigin,
  checkRateLimit,
  getAllowedCorsOrigin,
  getClientIpInfo,
  recordDailyVisitUv,
  resolveVisitCountry,
  sanitizeClientIp,
} from '../functions-lib/shared.ts';

type BindValue = string | number | null;

function createSqliteD1Adapter(sqlite: DatabaseSync): D1Database {
  const makePrepared = (sql: string, values: BindValue[] = []): D1PreparedStatement => {
    const stmt: Partial<D1PreparedStatement> = {
      bind(...nextValues: unknown[]) {
        return makePrepared(
          sql,
          nextValues.map((v) => {
            if (v === undefined || v === null) return null;
            if (typeof v === 'boolean') return v ? 1 : 0;
            return v as string | number;
          }),
        );
      },
      async first<T = unknown>(): Promise<T | null> {
        const prepared = sqlite.prepare(sql);
        const row = prepared.get(...values) as Record<string, unknown> | undefined;
        return row ? ({ ...row } as T) : null;
      },
      async all<T = unknown>(): Promise<D1Result<T>> {
        const prepared = sqlite.prepare(sql);
        const rawResults = prepared.all(...values) as Record<string, unknown>[];
        return {
          results: rawResults.map((row) => ({ ...row }) as T),
          success: true,
          meta: {} as D1Meta,
        };
      },
      async run<T = unknown>(): Promise<D1Result<T>> {
        sqlite.prepare(sql).run(...values);
        return {
          results: [],
          success: true,
          meta: {} as D1Meta,
        };
      },
    };
    return stmt as D1PreparedStatement;
  };

  return {
    prepare(sql: string) {
      return makePrepared(sql);
    },
  } as unknown as D1Database;
}

function createMemoryCache(): { cache: Cache; store: Map<string, Response> } {
  const store = new Map<string, Response>();
  const cache = {
    async match(req: RequestInfo | URL) {
      const key = typeof req === 'string' ? req : req instanceof URL ? req.toString() : req.url;
      const hit = store.get(key);
      return hit ? hit.clone() : undefined;
    },
    async put(req: RequestInfo | URL, res: Response) {
      const key = typeof req === 'string' ? req : req instanceof URL ? req.toString() : req.url;
      store.set(key, res.clone());
    },
  } as unknown as Cache;
  return { cache, store };
}

const RATE_LIMITS_DDL = `
CREATE TABLE rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start INTEGER NOT NULL
);
`;

describe('origin & CORS allowlist for Caddy reverse proxy', () => {
  it('allows https://yoppi0515.eu.cc and https://yoppi0515.pages.dev interchangeably', () => {
    const reqFromCustomToPages = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: { Origin: 'https://yoppi0515.eu.cc' },
    });
    assert.equal(checkOrigin(reqFromCustomToPages), true);
    assert.equal(getAllowedCorsOrigin(reqFromCustomToPages), 'https://yoppi0515.eu.cc');

    const reqFromPagesToCustom = new Request('https://yoppi0515.eu.cc/api/candle', {
      method: 'POST',
      headers: { Origin: 'https://yoppi0515.pages.dev' },
    });
    assert.equal(checkOrigin(reqFromPagesToCustom), true);
    assert.equal(getAllowedCorsOrigin(reqFromPagesToCustom), 'https://yoppi0515.pages.dev');

    const localReq = new Request('http://127.0.0.1:8788/api/candle', {
      method: 'POST',
      headers: { Origin: 'http://127.0.0.1:8788' },
    });
    assert.equal(checkOrigin(localReq), true);
    assert.equal(getAllowedCorsOrigin(localReq), 'http://127.0.0.1:8788');
  });

  it('rejects scheme mismatch, null, and untrusted origins', () => {
    const httpReq = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: { Origin: 'http://yoppi0515.eu.cc' },
    });
    assert.equal(checkOrigin(httpReq), false);
    assert.equal(getAllowedCorsOrigin(httpReq), null);

    const nullReq = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: { Origin: 'null' },
    });
    assert.equal(checkOrigin(nullReq), false);
    assert.equal(getAllowedCorsOrigin(nullReq), null);

    const evilReq = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(checkOrigin(evilReq), false);
    assert.equal(getAllowedCorsOrigin(evilReq), null);
  });
});

describe('sanitizeClientIp & getClientIpInfo', () => {
  it('validates IPv4, IPv6, IPv4:port, bracketed IPv6, and comma-separated lists', () => {
    assert.equal(sanitizeClientIp('203.0.113.10'), '203.0.113.10');
    assert.equal(sanitizeClientIp('203.0.113.10:54321'), '203.0.113.10');
    assert.equal(sanitizeClientIp('198.51.100.5, 10.0.0.1'), '198.51.100.5');
    assert.equal(sanitizeClientIp('2001:DB8::1'), '2001:db8::1');
    assert.equal(sanitizeClientIp('[2001:db8::1]:443'), '2001:db8::1');
    assert.equal(sanitizeClientIp('../etc/passwd'), null);
    assert.equal(sanitizeClientIp('999.0.0.1'), null);
    assert.equal(sanitizeClientIp(''), null);
  });

  it('trusts X-Origin-Client-IP only when X-Proxy-Secret matches env.PROXY_SECRET', async () => {
    const req = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: {
        'X-Proxy-Secret': 'top-secret-key',
        'X-Origin-Client-IP': '198.51.100.42:12345',
        'CF-Connecting-IP': '150.230.200.1',
      },
    });
    assert.deepEqual(await getClientIpInfo(req, { PROXY_SECRET: 'top-secret-key' }), {
      ip: '198.51.100.42',
      fromTrustedProxy: true,
    });

    // Wrong secret falls back to CF-Connecting-IP
    assert.deepEqual(await getClientIpInfo(req, { PROXY_SECRET: 'different-secret' }), {
      ip: '150.230.200.1',
      fromTrustedProxy: false,
    });

    // Missing env.PROXY_SECRET falls back to CF-Connecting-IP
    assert.deepEqual(await getClientIpInfo(req, {}), {
      ip: '150.230.200.1',
      fromTrustedProxy: false,
    });

    // Malformed X-Origin-Client-IP falls back safely
    const badIpReq = new Request('https://yoppi0515.pages.dev/api/candle', {
      method: 'POST',
      headers: {
        'X-Proxy-Secret': 'top-secret-key',
        'X-Origin-Client-IP': '../evil',
        'X-Forwarded-For': '203.0.113.99, 10.0.0.1',
      },
    });
    assert.deepEqual(await getClientIpInfo(badIpReq, { PROXY_SECRET: 'top-secret-key' }), {
      ip: '203.0.113.99',
      fromTrustedProxy: false,
    });
  });
});

describe('checkRateLimit & recordDailyVisitUv behind reverse proxy', () => {
  it('isolates rate limits per real visitor IP despite identical Caddy CF-Connecting-IP', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(RATE_LIMITS_DDL);
    const db = createSqliteD1Adapter(sqlite);
    const env = { PROXY_SECRET: 'proxy-s3cr3t' };

    const makeReq = (realIp: string) =>
      new Request('https://yoppi0515.pages.dev/api/candle', {
        method: 'POST',
        headers: {
          'CF-Connecting-IP': '150.230.200.1', // shared Osaka Caddy IP
          'X-Proxy-Secret': env.PROXY_SECRET,
          'X-Origin-Client-IP': realIp,
        },
      });

    assert.equal(await checkRateLimit(db, makeReq('203.0.113.10'), 'candle', 2, 60, env), true);
    assert.equal(await checkRateLimit(db, makeReq('203.0.113.10'), 'candle', 2, 60, env), true);
    assert.equal(await checkRateLimit(db, makeReq('203.0.113.10'), 'candle', 2, 60, env), false);

    // A second visitor behind the same Caddy IP still has their own bucket
    assert.equal(await checkRateLimit(db, makeReq('198.51.100.20'), 'candle', 2, 60, env), true);
  });

  it('deduplicates daily UV per real IP and JST day without expiring early', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(RATE_LIMITS_DDL);
    const db = createSqliteD1Adapter(sqlite);

    assert.equal(await recordDailyVisitUv(db, '2027-01-01', '203.0.113.10'), true);
    assert.equal(await recordDailyVisitUv(db, '2027-01-01', '203.0.113.10'), false);
    assert.equal(await recordDailyVisitUv(db, '2027-01-01', '198.51.100.20'), true);
    assert.equal(await recordDailyVisitUv(db, '2027-01-02', '203.0.113.10'), true);

    // Confirm UV bucket window_start sits at end of JST day, safe from rate_limit cleanup
    const rows = sqlite
      .prepare('SELECT window_start FROM rate_limits ORDER BY window_start ASC')
      .all() as Array<{ window_start: number }>;
    const expectedJan1End = Math.floor(Date.parse('2027-01-01T23:59:59+09:00') / 1000);
    assert.equal(rows[0].window_start, expectedJan1End);
  });
});

describe('resolveVisitCountry with 24h Cache API and 2s timeout', () => {
  it('queries api.country.is on cache miss and caches for 24h (86400s)', async () => {
    const { cache, store } = createMemoryCache();
    let fetchCalls = 0;
    const requestedUrls: string[] = [];
    const mockFetch: typeof fetch = async (input) => {
      fetchCalls += 1;
      requestedUrls.push(String(input));
      return new Response(JSON.stringify({ ip: '198.51.100.77', country: 'cn' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const req = new Request('https://yoppi0515.pages.dev/api/visit', {
      method: 'POST',
      headers: {
        Origin: 'https://yoppi0515.eu.cc',
        'X-Proxy-Secret': 'secret-1',
        'X-Origin-Client-IP': '198.51.100.77',
        'cf-ipcountry': 'JP', // Caddy's Osaka IP country must be ignored when trusted proxy
      },
    });

    const first = await resolveVisitCountry(req, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: mockFetch,
      cache,
    });
    assert.equal(first, 'CN');
    assert.equal(fetchCalls, 1);
    assert.deepEqual(requestedUrls, ['https://api.country.is/198.51.100.77']);

    const cachedEntry = Array.from(store.values())[0];
    assert.equal(cachedEntry.headers.get('Cache-Control'), 'public, max-age=86400');

    // Second lookup must hit cache without calling fetch
    const second = await resolveVisitCountry(req, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: mockFetch,
      cache,
    });
    assert.equal(second, 'CN');
    assert.equal(fetchCalls, 1);
  });

  it('aborts on timeout and degrades safely to UNKNOWN without caching', async () => {
    const { cache, store } = createMemoryCache();
    const slowFetch: typeof fetch = (_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });

    const req = new Request('https://yoppi0515.pages.dev/api/visit', {
      method: 'POST',
      headers: {
        'X-Proxy-Secret': 'secret-1',
        'X-Origin-Client-IP': '203.0.113.88',
        'cf-ipcountry': 'JP',
      },
    });

    const country = await resolveVisitCountry(req, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: slowFetch,
      cache,
      timeoutMs: 25,
    });
    assert.equal(country, 'UNKNOWN');
    assert.equal(store.size, 0);
  });

  it('degrades to UNKNOWN on upstream HTTP 500, invalid JSON, XX, or private IP without caching', async () => {
    const { cache, store } = createMemoryCache();
    let calls = 0;

    const reqPublic = new Request('https://yoppi0515.pages.dev/api/visit', {
      method: 'POST',
      headers: {
        'X-Proxy-Secret': 'secret-1',
        'X-Origin-Client-IP': '203.0.113.55',
      },
    });

    const res500 = await resolveVisitCountry(reqPublic, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: async () => {
        calls += 1;
        return new Response('err', { status: 500 });
      },
      cache,
    });
    assert.equal(res500, 'UNKNOWN');

    const resBadJson = await resolveVisitCountry(reqPublic, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: async () => {
        calls += 1;
        return new Response('not-json', { status: 200 });
      },
      cache,
    });
    assert.equal(resBadJson, 'UNKNOWN');

    const resXX = await resolveVisitCountry(reqPublic, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: async () => {
        calls += 1;
        return new Response(JSON.stringify({ country: 'XX' }), { status: 200 });
      },
      cache,
    });
    assert.equal(resXX, 'UNKNOWN');
    assert.equal(calls, 3);
    assert.equal(store.size, 0);

    const reqPrivate = new Request('https://yoppi0515.pages.dev/api/visit', {
      method: 'POST',
      headers: {
        'X-Proxy-Secret': 'secret-1',
        'X-Origin-Client-IP': '192.168.1.1',
      },
    });
    const resPrivate = await resolveVisitCountry(reqPrivate, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: async () => {
        calls += 1;
        return new Response(JSON.stringify({ country: 'US' }), { status: 200 });
      },
      cache,
    });
    assert.equal(resPrivate, 'UNKNOWN');
    assert.equal(calls, 3); // did not hit external API for private IP
  });

  it('uses cf-ipcountry directly without external lookup when not from trusted proxy', async () => {
    const { cache } = createMemoryCache();
    let fetchCalled = false;
    const req = new Request('https://yoppi0515.pages.dev/api/visit', {
      method: 'POST',
      headers: {
        'cf-ipcountry': 'TW',
      },
    });

    const country = await resolveVisitCountry(req, { PROXY_SECRET: 'secret-1' }, {
      fetchFn: async () => {
        fetchCalled = true;
        return new Response(JSON.stringify({ country: 'US' }), { status: 200 });
      },
      cache,
    });
    assert.equal(country, 'TW');
    assert.equal(fetchCalled, false);
  });
});
