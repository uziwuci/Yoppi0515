import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import {
  ADMIN_COOKIE_NAME,
  type Env,
  checkOrigin,
  createAdminSessionToken,
  deleteBannedIp,
  handleIpBanMiddleware,
  insertWishWithOptionalIp,
  isAdminAuthenticated,
  isAdminExemptPath,
  listBannedIps,
  queryAdminWishes,
  sanitizeClientIp,
  serializeWishRow,
  updateAdminWishStatus,
  upsertBannedIp,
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

const LEGACY_WISHES_NO_HIDDEN_NO_IP = `
CREATE TABLE wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  message TEXT NOT NULL,
  skin TEXT NOT NULL DEFAULT 'fluctus' CHECK (skin IN ('fluctus', 'valigia', 'page', 'live')),
  is_capsule INTEGER NOT NULL DEFAULT 0 CHECK (is_capsule IN (0, 1)),
  likes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'blocked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
`;

const FULL_WISHES_DDL = `
CREATE TABLE wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  message TEXT NOT NULL,
  skin TEXT NOT NULL DEFAULT 'fluctus' CHECK (skin IN ('fluctus', 'valigia', 'page', 'live')),
  is_capsule INTEGER NOT NULL DEFAULT 0 CHECK (is_capsule IN (0, 1)),
  likes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'blocked')),
  is_hidden INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),
  client_ip TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
`;

describe('isAdminExemptPath anti-lockout rules', () => {
  it('exempts admin page routes and admin API routes', () => {
    assert.equal(isAdminExemptPath('/admin'), true);
    assert.equal(isAdminExemptPath('/admin/'), true);
    assert.equal(isAdminExemptPath('/admin.html'), true);
    assert.equal(isAdminExemptPath('/ADMIN/settings'), true);
    assert.equal(isAdminExemptPath('//admin//'), true);
    assert.equal(isAdminExemptPath('/api/admin'), true);
    assert.equal(isAdminExemptPath('/api/admin/login'), true);
    assert.equal(isAdminExemptPath('/api/admin/banned-ips'), true);
    assert.equal(isAdminExemptPath('/api/admin/wishes/1'), true);
  });

  it('does not exempt public pages or public APIs', () => {
    assert.equal(isAdminExemptPath('/'), false);
    assert.equal(isAdminExemptPath('/index.html'), false);
    assert.equal(isAdminExemptPath('/api/wishes'), false);
    assert.equal(isAdminExemptPath('/api/candle'), false);
    assert.equal(isAdminExemptPath('/api/stats'), false);
    assert.equal(isAdminExemptPath('/api/visit'), false);
    assert.equal(isAdminExemptPath('/administrator-fake'), false);
  });
});

describe('handleIpBanMiddleware enforcement & anti-lockout', () => {
  it('auto-creates banned_ips when missing and allows clean traffic', async () => {
    const sqlite = new DatabaseSync(':memory:');
    const db = createSqliteD1Adapter(sqlite);
    const env: Env = { DB: db, PROXY_SECRET: 'proxy-secret' };

    const req = new Request('https://yoppi0515.pages.dev/', {
      headers: {
        'X-Proxy-Secret': 'proxy-secret',
        'X-Origin-Client-IP': '203.0.113.10',
      },
    });
    const res = await handleIpBanMiddleware(req, env, async () => new Response('home', { status: 200 }));
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'home');

    const table = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'banned_ips'")
      .get() as { name: string } | undefined;
    assert.equal(table?.name, 'banned_ips');
  });

  it('blocks banned IP on HTML & API routes, honors proxy secret, exempts admin, and restores on unban', async () => {
    const sqlite = new DatabaseSync(':memory:');
    const db = createSqliteD1Adapter(sqlite);
    const env: Env = { DB: db, PROXY_SECRET: 'osaka-secret' };
    await upsertBannedIp(db, '203.0.113.99', 'spam bot');

    // 1. Banned visitor hitting "/" via trusted Caddy proxy -> 403 HTML
    const bannedHomeReq = new Request('https://yoppi0515.pages.dev/', {
      headers: {
        'CF-Connecting-IP': '150.230.200.1',
        'X-Proxy-Secret': 'osaka-secret',
        'X-Origin-Client-IP': '203.0.113.99',
      },
    });
    const homeRes = await handleIpBanMiddleware(
      bannedHomeReq,
      env,
      async () => new Response('should not render', { status: 200 }),
    );
    assert.equal(homeRes.status, 403);
    assert.match(homeRes.headers.get('Content-Type') ?? '', /text\/html/i);
    assert.match(await homeRes.text(), /403 - 您的访问已被限制/);

    // 2. Banned visitor hitting "/index.html" -> 403 HTML
    const bannedIndexReq = new Request('https://yoppi0515.pages.dev/index.html', {
      headers: {
        'CF-Connecting-IP': '203.0.113.99',
      },
    });
    const indexRes = await handleIpBanMiddleware(
      bannedIndexReq,
      env,
      async () => new Response('should not render', { status: 200 }),
    );
    assert.equal(indexRes.status, 403);

    // 3. Banned visitor hitting "/api/wishes" from https://yoppi0515.eu.cc -> 403 JSON + CORS
    const bannedApiReq = new Request('https://yoppi0515.pages.dev/api/wishes', {
      headers: {
        Origin: 'https://yoppi0515.eu.cc',
        'X-Proxy-Secret': 'osaka-secret',
        'X-Origin-Client-IP': '203.0.113.99',
      },
    });
    const apiRes = await handleIpBanMiddleware(
      bannedApiReq,
      env,
      async () => new Response('should not reach api', { status: 200 }),
    );
    assert.equal(apiRes.status, 403);
    assert.equal(apiRes.headers.get('Access-Control-Allow-Origin'), 'https://yoppi0515.eu.cc');
    const apiJson = (await apiRes.json()) as { ok: boolean; code: string };
    assert.equal(apiJson.ok, false);
    assert.equal(apiJson.code, 'IP_BANNED');

    // 4. Different visitor sharing the same Caddy CF-Connecting-IP is NOT blocked
    const goodVisitorReq = new Request('https://yoppi0515.pages.dev/', {
      headers: {
        'CF-Connecting-IP': '150.230.200.1',
        'X-Proxy-Secret': 'osaka-secret',
        'X-Origin-Client-IP': '198.51.100.7',
      },
    });
    const goodRes = await handleIpBanMiddleware(
      goodVisitorReq,
      env,
      async () => new Response('welcome', { status: 200 }),
    );
    assert.equal(goodRes.status, 200);

    // 5. Anti-lockout: banned IP MUST still access /admin, /admin.html, and /api/admin/*
    for (const path of ['/admin', '/admin/', '/admin.html', '/api/admin/login', '/api/admin/banned-ips']) {
      const adminReq = new Request(`https://yoppi0515.pages.dev${path}`, {
        headers: {
          'X-Proxy-Secret': 'osaka-secret',
          'X-Origin-Client-IP': '203.0.113.99',
        },
      });
      const adminRes = await handleIpBanMiddleware(
        adminReq,
        env,
        async () => new Response('admin ok', { status: 200 }),
      );
      assert.equal(adminRes.status, 200, `Expected ${path} to bypass IP ban`);
    }

    // 6. Unban restores immediate access
    assert.equal(await deleteBannedIp(db, '203.0.113.99'), true);
    const restoredRes = await handleIpBanMiddleware(
      bannedHomeReq,
      env,
      async () => new Response('restored', { status: 200 }),
    );
    assert.equal(restoredRes.status, 200);
    assert.equal(await restoredRes.text(), 'restored');
  });
});

describe('wishes.client_ip compatibility & privacy', () => {
  it('handles missing client_ip & is_hidden columns cleanly without leaking IP publicly', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(LEGACY_WISHES_NO_HIDDEN_NO_IP);
    const db = createSqliteD1Adapter(sqlite);

    const inserted = await insertWishWithOptionalIp(db, {
      nickname: 'alice',
      message: 'happy bday',
      skin: 'fluctus',
      isCapsule: false,
      status: 'approved',
      clientIp: '203.0.113.50',
    });
    assert.ok(inserted);
    assert.equal(inserted.id, 1);

    const adminRes = await queryAdminWishes(db, {
      filterStatus: 'approved',
      limit: 10,
      offset: 0,
    });
    assert.equal(adminRes.hiddenSupported, false);
    assert.equal(adminRes.clientIpSupported, false);
    assert.equal(adminRes.rows[0].client_ip, null);

    // Upgrade only client_ip column (still without is_hidden)
    sqlite.exec('ALTER TABLE wishes ADD COLUMN client_ip TEXT;');
    const inserted2 = await insertWishWithOptionalIp(db, {
      nickname: 'bob',
      message: 'second note',
      skin: 'valigia',
      isCapsule: false,
      status: 'approved',
      clientIp: '198.51.100.88',
    });
    assert.equal(inserted2?.client_ip, '198.51.100.88');

    const adminRes2 = await queryAdminWishes(db, {
      filterStatus: 'approved',
      limit: 10,
      offset: 0,
    });
    assert.equal(adminRes2.hiddenSupported, false);
    assert.equal(adminRes2.clientIpSupported, true);
    assert.equal(adminRes2.rows[0].client_ip, '198.51.100.88');
    assert.equal(adminRes2.rows[1].client_ip, null);

    // Public serialization must never include client_ip
    const serialized = serializeWishRow(adminRes2.rows[0], true) as unknown as Record<string, unknown>;
    assert.equal('client_ip' in serialized, false);
  });
});

describe('/api/admin/banned-ips auth & CRUD helpers', () => {
  it('verifies handler guards (auth + origin) and full IPv4/IPv6 ban + wish hide/delete + unban workflow', async () => {
    const handlerSource = readFileSync(
      new URL('../functions/api/admin/banned-ips.ts', import.meta.url),
      'utf8',
    );
    assert.ok(handlerSource.includes('isAdminAuthenticated'));
    assert.ok(handlerSource.includes('checkOrigin'));

    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(FULL_WISHES_DDL);
    const db = createSqliteD1Adapter(sqlite);
    const env: Env = { DB: db, ADMIN_PASSWORD: 'admin-password-123' };

    const token = await createAdminSessionToken(env.ADMIN_PASSWORD!);
    const authedReq = new Request('https://yoppi0515.pages.dev/api/admin/banned-ips', {
      method: 'POST',
      headers: {
        Cookie: `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
        Origin: 'https://yoppi0515.eu.cc',
      },
    });
    const unauthedReq = new Request('https://yoppi0515.pages.dev/api/admin/banned-ips', {
      method: 'POST',
      headers: {
        Origin: 'https://evil.example',
      },
    });

    assert.equal(await isAdminAuthenticated(unauthedReq, env), false);
    assert.equal(checkOrigin(unauthedReq), false);
    assert.equal(await isAdminAuthenticated(authedReq, env), true);
    assert.equal(checkOrigin(authedReq), true);

    assert.equal(sanitizeClientIp('not-an-ip'), null);
    await assert.rejects(() => upsertBannedIp(db, 'not-an-ip', 'bad'), /INVALID_IP/);

    // Seed two wishes
    await insertWishWithOptionalIp(db, {
      nickname: 'spammer1',
      message: 'bad 1',
      skin: 'fluctus',
      isCapsule: false,
      status: 'approved',
      clientIp: '203.0.113.55',
    });
    await insertWishWithOptionalIp(db, {
      nickname: 'spammer2',
      message: 'bad 2',
      skin: 'live',
      isCapsule: false,
      status: 'approved',
      clientIp: '2001:DB8::42',
    });

    // Ban IP #1 and hide wish #1
    const banned1 = await upsertBannedIp(db, '203.0.113.55', '刷屏');
    assert.equal(banned1.ip, '203.0.113.55');
    assert.equal(banned1.reason, '刷屏');
    const hideRes = await updateAdminWishStatus(db, 1, 'hidden');
    assert.deepEqual(hideRes, { ok: true, id: 1, status: 'hidden' });
    const wish1Row = sqlite.prepare('SELECT is_hidden FROM wishes WHERE id = 1').get() as {
      is_hidden: number;
    };
    assert.equal(wish1Row.is_hidden, 1);

    // Re-banning with empty reason keeps previous reason
    const reban1 = await upsertBannedIp(db, '203.0.113.55', '');
    assert.equal(reban1.reason, '刷屏');

    // Ban IPv6 #2 (normalized lowercase) and delete wish #2
    const banned2 = await upsertBannedIp(db, '2001:DB8::42', '恶意内容');
    assert.equal(banned2.ip, '2001:db8::42');
    sqlite.prepare('DELETE FROM wishes WHERE id = 2').run();
    assert.equal(sqlite.prepare('SELECT id FROM wishes WHERE id = 2').get(), undefined);

    const list = await listBannedIps(db);
    assert.equal(list.length, 2);
    assert.equal(list.some((e) => e.ip === '2001:db8::42'), true);

    assert.equal(await deleteBannedIp(db, '2001:DB8::42'), true);
    assert.equal(await deleteBannedIp(db, '2001:DB8::42'), false);
  });
});

describe('public/_routes.json whitelist configuration', () => {
  it('uses strict whitelist mode for HTML entries and /api/* with zero prefix wildcards', () => {
    const raw = readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8');
    const parsed = JSON.parse(raw) as {
      version: number;
      include: string[];
      exclude: string[];
    };
    assert.equal(parsed.version, 1);
    assert.ok(parsed.include.includes('/'));
    assert.ok(parsed.include.includes('/index.html'));
    assert.ok(parsed.include.includes('/api/*'));
    assert.equal(parsed.include.includes('/*'), false);
    for (const rule of [...parsed.include, ...parsed.exclude]) {
      assert.equal(
        /^\/\*\.[^/]+$/.test(rule),
        false,
        `Invalid Cloudflare Pages prefix wildcard in _routes.json: ${rule}`,
      );
    }
  });
});
