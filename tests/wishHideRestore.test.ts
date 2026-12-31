import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import {
  countPublicWishes,
  incrementPublicWishLikes,
  parseAdminWishPatchTarget,
  queryAdminWishes,
  queryPublicWishes,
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
        const prepared = sqlite.prepare(sql);
        const row = prepared.get(...values) as Record<string, unknown> | undefined;
        return row ? ({ ...row } as T) : null;
      },
      async all<T = unknown>(): Promise<D1Result<T>> {
        const prepared = sqlite.prepare(sql);
        const rawResults = prepared.all(...values) as Record<string, unknown>[];
        const results = rawResults.map((row) => ({ ...row }) as T);
        return {
          results,
          success: true,
          meta: {} as D1Meta,
        };
      },
      async run<T = unknown>(): Promise<D1Result<T>> {
        const prepared = sqlite.prepare(sql);
        prepared.run(...values);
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

const LEGACY_WISHES_DDL = `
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

const MIGRATION_SQL = `
ALTER TABLE wishes ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1));
CREATE INDEX IF NOT EXISTS idx_wishes_hidden_status_id ON wishes (is_hidden, status, id DESC);
`;

describe('parseAdminWishPatchTarget', () => {
  it('maps explicit action values hide / restore / approve', () => {
    assert.equal(parseAdminWishPatchTarget({ action: 'hide' }), 'hidden');
    assert.equal(parseAdminWishPatchTarget({ action: 'restore' }), 'approved');
    assert.equal(parseAdminWishPatchTarget({ action: 'approve' }), 'approved');
  });

  it('accepts valid status values including hidden', () => {
    assert.equal(parseAdminWishPatchTarget({ status: 'hidden' }), 'hidden');
    assert.equal(parseAdminWishPatchTarget({ status: 'approved' }), 'approved');
    assert.equal(parseAdminWishPatchTarget({ status: 'pending' }), 'pending');
    assert.equal(parseAdminWishPatchTarget({ status: 'blocked' }), 'blocked');
  });

  it('defaults empty body to approved and rejects invalid values', () => {
    assert.equal(parseAdminWishPatchTarget({}), 'approved');
    assert.equal(parseAdminWishPatchTarget({ action: 'delete' }), null);
    assert.equal(parseAdminWishPatchTarget({ status: 'unknown' }), null);
  });
});

describe('wish hide / restore workflow on SQLite D1 schema', () => {
  it('gracefully falls back before is_hidden migration and blocks hide cleanly', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(LEGACY_WISHES_DDL);
    sqlite
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run('alice', 'happy birthday', 'fluctus', 0, 3, 'approved', '2026-12-26 16:57:00');

    // Confirm existing strict CHECK rejects status = 'hidden'
    assert.throws(() => {
      sqlite.prepare("UPDATE wishes SET status = 'hidden' WHERE id = 1").run();
    }, /CHECK constraint failed/i);

    const db = createSqliteD1Adapter(sqlite);

    assert.equal(await countPublicWishes(db), 1);
    const pub = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.equal(pub.total, 1);

    const adminHiddenBefore = await queryAdminWishes(db, {
      filterStatus: 'hidden',
      limit: 10,
      offset: 0,
    });
    assert.equal(adminHiddenBefore.hiddenSupported, false);
    assert.equal(adminHiddenBefore.counts.approved, 1);
    assert.equal(adminHiddenBefore.counts.hidden, 0);
    assert.equal(adminHiddenBefore.rows.length, 0);

    const hideRes = await updateAdminWishStatus(db, 1, 'hidden');
    assert.deepEqual(hideRes, { ok: false, code: 'MIGRATION_REQUIRED' });
  });

  it('hides and restores an approved time capsule wish while preserving every field', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(LEGACY_WISHES_DDL);
    sqlite
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        '__ANONYMOUS__',
        'secret capsule note',
        'valigia',
        1,
        7,
        'approved',
        '2026-12-26 16:57:00',
      );
    sqlite
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run('bob', 'public note', 'fluctus', 0, 2, 'approved', '2026-12-27 01:00:00');
    sqlite
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run('spam', 'blocked note', 'page', 0, 0, 'blocked', '2026-12-27 02:00:00');

    // Apply safe additive migration
    sqlite.exec(MIGRATION_SQL);
    const db = createSqliteD1Adapter(sqlite);

    assert.equal(await countPublicWishes(db), 2);

    // Hide wish #1 (time capsule)
    const hideResult = await updateAdminWishStatus(db, 1, 'hidden');
    assert.deepEqual(hideResult, { ok: true, id: 1, status: 'hidden' });

    // Strictly excluded from public list (all & skin), count, and like endpoint
    assert.equal(await countPublicWishes(db), 1);
    const pubAll = await queryPublicWishes(db, { skinFilter: null, limit: 10, offset: 0 });
    assert.deepEqual(
      pubAll.rows.map((r) => r.id),
      [2],
    );
    const pubValigia = await queryPublicWishes(db, { skinFilter: 'valigia', limit: 10, offset: 0 });
    assert.equal(pubValigia.total, 0);
    assert.equal(pubValigia.rows.length, 0);
    assert.equal(await incrementPublicWishLikes(db, 1), null);

    // Visible in admin hidden tab with exact non-overlapping counts
    const adminHidden = await queryAdminWishes(db, {
      filterStatus: 'hidden',
      limit: 10,
      offset: 0,
    });
    assert.equal(adminHidden.hiddenSupported, true);
    assert.deepEqual(adminHidden.counts, {
      pending: 0,
      approved: 1,
      hidden: 1,
      blocked: 1,
    });
    assert.equal(adminHidden.rows.length, 1);
    assert.equal(adminHidden.rows[0].id, 1);
    assert.equal(adminHidden.rows[0].message, 'secret capsule note');
    assert.equal(adminHidden.rows[0].is_capsule, 1);
    assert.equal(adminHidden.rows[0].created_at, '2026-12-26 16:57:00');

    // Restore wish #1 back to public
    const restoreResult = await updateAdminWishStatus(db, 1, 'approved');
    assert.deepEqual(restoreResult, { ok: true, id: 1, status: 'approved' });

    assert.equal(await countPublicWishes(db), 2);
    const pubRestored = await queryPublicWishes(db, { skinFilter: 'valigia', limit: 10, offset: 0 });
    assert.equal(pubRestored.total, 1);
    const restoredRow = pubRestored.rows[0];
    assert.equal(restoredRow.id, 1);
    assert.equal(restoredRow.nickname, '__ANONYMOUS__');
    assert.equal(restoredRow.skin, 'valigia');
    assert.equal(restoredRow.is_capsule, 1);
    assert.equal(restoredRow.likes, 7);
    assert.equal(restoredRow.created_at, '2026-12-26 16:57:00');

    // Time capsule remains sealed before unlock and exposes message once unlocked
    const sealedView = serializeWishRow(restoredRow, false);
    assert.equal(sealedView.sealed, true);
    assert.equal(sealedView.is_capsule, true);
    assert.equal(sealedView.is_anonymous, true);
    assert.equal(sealedView.message, '');

    const unlockedView = serializeWishRow(restoredRow, true);
    assert.equal(unlockedView.sealed, false);
    assert.equal(unlockedView.message, 'secret capsule note');

    // Can be liked again after restore
    const liked = await incrementPublicWishLikes(db, 1);
    assert.deepEqual(liked, { id: 1, likes: 8 });
  });

  it('hides a pending wish into hidden and restores it directly to approved', async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(LEGACY_WISHES_DDL);
    sqlite.exec(MIGRATION_SQL);
    sqlite
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run('carol', 'waiting review', 'page', 0, 0, 'pending', '2026-12-28 05:00:00');

    const db = createSqliteD1Adapter(sqlite);

    assert.deepEqual(await updateAdminWishStatus(db, 1, 'hidden'), {
      ok: true,
      id: 1,
      status: 'hidden',
    });
    assert.equal(await countPublicWishes(db), 0);

    const hiddenList = await queryAdminWishes(db, { filterStatus: 'hidden', limit: 10, offset: 0 });
    assert.deepEqual(hiddenList.counts, { pending: 0, approved: 0, hidden: 1, blocked: 0 });

    assert.deepEqual(await updateAdminWishStatus(db, 1, 'approved'), {
      ok: true,
      id: 1,
      status: 'approved',
    });
    assert.equal(await countPublicWishes(db), 1);
    const missing = await updateAdminWishStatus(db, 999, 'hidden');
    assert.deepEqual(missing, { ok: false, code: 'NOT_FOUND' });
  });
});
