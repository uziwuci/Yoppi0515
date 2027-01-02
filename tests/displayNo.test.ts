import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import {
  queryAdminWishes,
  queryPublicWishes,
  resolvePublicWishDisplayNo,
  serializeWishRow,
  updateAdminWishStatus,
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
        const row = sqlite.prepare(sql).get(...values) as Record<string, unknown> | undefined;
        return row ? ({ ...row } as T) : null;
      },
      async all<T = unknown>(): Promise<D1Result<T>> {
        const rawResults = sqlite.prepare(sql).all(...values) as Record<string, unknown>[];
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

const LEGACY_WISHES_NO_HIDDEN_DDL = `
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

function seedFullDb(): { sqlite: DatabaseSync; db: D1Database } {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(FULL_WISHES_DDL);
  const insert = sqlite.prepare(
    `INSERT INTO wishes (id, nickname, message, skin, is_capsule, likes, status, is_hidden, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  // Non-contiguous real IDs with pending, blocked, hidden, and approved rows mixed in
  insert.run(2, 'pending-user', 'waiting review', 'fluctus', 0, 0, 'pending', 0, '2026-12-01T00:00:00Z');
  insert.run(5, 'alice', 'first public', 'fluctus', 0, 1, 'approved', 0, '2026-12-02T00:00:00Z');
  insert.run(8, 'blocked-user', 'spam message', 'page', 0, 0, 'blocked', 0, '2026-12-03T00:00:00Z');
  insert.run(12, 'bob', 'second public (same ts)', 'valigia', 0, 2, 'approved', 0, '2026-12-04T00:00:00Z');
  insert.run(15, 'hidden-user', 'hidden row', 'live', 0, 0, 'approved', 1, '2026-12-04T12:00:00Z');
  insert.run(23, 'carol', 'third public (same ts tie break)', 'fluctus', 0, 3, 'approved', 0, '2026-12-04T00:00:00Z');

  return { sqlite, db: createSqliteD1Adapter(sqlite) };
}

describe('continuous public display_no window function', () => {
  it('assigns contiguous 1..N display_no ordered by (created_at ASC, id ASC) and returns newest-first', async () => {
    const { db } = seedFullDb();

    const pub = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.equal(pub.total, 3);
    assert.deepEqual(
      pub.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 3 },
        { id: 12, display_no: 2 },
        { id: 5, display_no: 1 },
      ],
    );

    // Public serialization exposes matching display_no & wish_number while preserving real id
    const serialized = serializeWishRow(pub.rows[0], true);
    assert.equal(serialized.id, 23);
    assert.equal(serialized.display_no, 3);
    assert.equal(serialized.wish_number, 3);
  });

  it('preserves global public display_no when filtering by skin', async () => {
    const { db } = seedFullDb();

    const fluctusOnly = await queryPublicWishes(db, { skinFilter: 'fluctus', limit: 10, offset: 0 });
    assert.equal(fluctusOnly.total, 2);
    assert.deepEqual(
      fluctusOnly.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 3 },
        { id: 5, display_no: 1 },
      ],
    );

    const valigiaOnly = await queryPublicWishes(db, { skinFilter: 'valigia', limit: 10, offset: 0 });
    assert.equal(valigiaOnly.total, 1);
    assert.deepEqual(
      valigiaOnly.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [{ id: 12, display_no: 2 }],
    );
  });

  it('keeps public display_no contiguous immediately after deleting a middle public wish', async () => {
    const { sqlite, db } = seedFullDb();

    // Delete middle wish (id = 12)
    sqlite.prepare('DELETE FROM wishes WHERE id = 12').run();

    const pub = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.equal(pub.total, 2);
    assert.deepEqual(
      pub.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 2 },
        { id: 5, display_no: 1 },
      ],
    );

    // Real id of carol stays 23
    assert.equal(serializeWishRow(pub.rows[0], true).id, 23);
    assert.equal(serializeWishRow(pub.rows[0], true).display_no, 2);
  });

  it('re-sequences cleanly when hiding and restoring a public wish', async () => {
    const { db } = seedFullDb();

    // Hide id = 12 (was display_no 2)
    assert.deepEqual(await updateAdminWishStatus(db, 12, 'hidden'), {
      ok: true,
      id: 12,
      status: 'hidden',
    });

    const pubAfterHide = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.deepEqual(
      pubAfterHide.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 2 },
        { id: 5, display_no: 1 },
      ],
    );

    // Admin hidden tab keeps real id and returns display_no: null
    const adminHidden = await queryAdminWishes(db, {
      filterStatus: 'hidden',
      limit: 10,
      offset: 0,
    });
    assert.deepEqual(
      adminHidden.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 15, display_no: null },
        { id: 12, display_no: null },
      ],
    );

    // Restore id = 12 back to approved -> returns chronologically to display_no 2
    assert.deepEqual(await updateAdminWishStatus(db, 12, 'approved'), {
      ok: true,
      id: 12,
      status: 'approved',
    });

    const pubAfterRestore = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.deepEqual(
      pubAfterRestore.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 3 },
        { id: 12, display_no: 2 },
        { id: 5, display_no: 1 },
      ],
    );
  });

  it('returns display_no only on admin approved tab and null on pending/hidden/blocked tabs', async () => {
    const { db } = seedFullDb();

    const approved = await queryAdminWishes(db, { filterStatus: 'approved', limit: 10, offset: 0 });
    assert.deepEqual(
      approved.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 23, display_no: 3 },
        { id: 12, display_no: 2 },
        { id: 5, display_no: 1 },
      ],
    );

    for (const status of ['pending', 'hidden', 'blocked'] as const) {
      const res = await queryAdminWishes(db, { filterStatus: status, limit: 10, offset: 0 });
      assert.ok(res.rows.length > 0, `expected rows for status=${status}`);
      for (const row of res.rows) {
        assert.equal(row.display_no, null, `expected display_no=null for status=${status}`);
      }
    }
  });

  it('resolves exact continuous display_no for newly approved wishes including legacy schema without is_hidden', async () => {
    const { sqlite, db } = seedFullDb();
    sqlite
      .prepare(
        `INSERT INTO wishes (id, nickname, message, skin, is_capsule, likes, status, is_hidden, created_at)
         VALUES (99, 'dave', 'fourth public', 'live', 0, 0, 'approved', 0, '2026-12-05T00:00:00Z')`,
      )
      .run();

    assert.equal(await resolvePublicWishDisplayNo(db, 99), 4);
    assert.equal(await resolvePublicWishDisplayNo(db, 5), 1);

    // Pre-migration legacy schema without is_hidden
    const legacySqlite = new DatabaseSync(':memory:');
    legacySqlite.exec(LEGACY_WISHES_NO_HIDDEN_DDL);
    const legacyInsert = legacySqlite.prepare(
      `INSERT INTO wishes (id, nickname, message, skin, is_capsule, likes, status, created_at)
       VALUES (?, ?, ?, ?, 0, 0, ?, ?)`,
    );
    legacyInsert.run(7, 'x', 'old 1', 'fluctus', 'approved', '2026-12-01T00:00:00Z');
    legacyInsert.run(14, 'y', 'old blocked', 'fluctus', 'blocked', '2026-12-02T00:00:00Z');
    legacyInsert.run(30, 'z', 'old 2', 'page', 'approved', '2026-12-03T00:00:00Z');
    const legacyDb = createSqliteD1Adapter(legacySqlite);

    assert.equal(await resolvePublicWishDisplayNo(legacyDb, 30), 2);
    const legacyPub = await queryPublicWishes(legacyDb, { skinFilter: null, limit: 10, offset: 0 });
    assert.deepEqual(
      legacyPub.rows.map((r) => ({ id: r.id, display_no: r.display_no })),
      [
        { id: 30, display_no: 2 },
        { id: 7, display_no: 1 },
      ],
    );
  });
});
