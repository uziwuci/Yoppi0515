import {
  type Env,
  type WishRow,
  ANONYMOUS_NICKNAME_SENTINEL,
  BIRTHDAY_UTC_MS,
  PUBLIC_APPROVED_SQL,
  checkOrigin,
  checkRateLimit,
  isBirthdayUnlocked,
  isValidSkin,
  jsonResponse,
  loadModerationSettings,
  resolveWishModerationOutcome,
  sanitizeText,
  serializeWishRow,
  unicodeLength,
} from '../../functions-lib/shared';

interface CreateWishBody {
  nickname?: unknown;
  is_anonymous?: unknown;
  message?: unknown;
  skin?: unknown;
  is_capsule?: unknown;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }

  try {
    const url = new URL(request.url);
    const unlocked = isBirthdayUnlocked(url);

    const rawSkin = url.searchParams.get('skin');
    const skinFilter = rawSkin && rawSkin !== 'all' && isValidSkin(rawSkin) ? rawSkin : null;

    const rawPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

    const rawLimit = Number.parseInt(url.searchParams.get('limit') ?? '12', 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 12;
    const offset = (page - 1) * limit;

    let rowsResult: D1Result<WishRow>;
    let totalRow: { total: number } | null;

    if (skinFilter) {
      [rowsResult, totalRow] = await Promise.all([
        env.DB.prepare(
          `SELECT id, nickname, message, skin, is_capsule, likes, status, created_at
           FROM wishes
           WHERE skin = ? AND ${PUBLIC_APPROVED_SQL}
           ORDER BY id DESC
           LIMIT ? OFFSET ?`,
        )
          .bind(skinFilter, limit, offset)
          .all<WishRow>(),
        env.DB.prepare(
          `SELECT COUNT(*) AS total FROM wishes WHERE skin = ? AND ${PUBLIC_APPROVED_SQL}`,
        )
          .bind(skinFilter)
          .first<{ total: number }>(),
      ]);
    } else {
      [rowsResult, totalRow] = await Promise.all([
        env.DB.prepare(
          `SELECT id, nickname, message, skin, is_capsule, likes, status, created_at
           FROM wishes
           WHERE ${PUBLIC_APPROVED_SQL}
           ORDER BY id DESC
           LIMIT ? OFFSET ?`,
        )
          .bind(limit, offset)
          .all<WishRow>(),
        env.DB.prepare(
          `SELECT COUNT(*) AS total FROM wishes WHERE ${PUBLIC_APPROVED_SQL}`,
        ).first<{ total: number }>(),
      ]);
    }

    const total = totalRow?.total ?? 0;
    const wishes = (rowsResult.results ?? []).map((row) => serializeWishRow(row, unlocked));

    return jsonResponse({
      ok: true,
      wishes,
      total,
      page,
      limit,
      has_more: offset + wishes.length < total,
      unlocked,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load wishes.' }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }

  const allowed = await checkRateLimit(env.DB, request, 'wish_create', 6, 600);
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Submission rate limit reached. Please wait a moment.' },
      429,
      { 'Retry-After': '60' },
    );
  }

  let body: CreateWishBody;
  try {
    body = (await request.json()) as CreateWishBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (typeof body.message !== 'string') {
    return jsonResponse({ ok: false, error: 'Message is required.' }, 400);
  }
  if (body.nickname !== undefined && body.nickname !== null && typeof body.nickname !== 'string') {
    return jsonResponse({ ok: false, error: 'Nickname must be a string.' }, 400);
  }

  const rawNickname =
    typeof body.nickname === 'string'
      ? sanitizeText(body.nickname, 1).replace(/\n/g, ' ')
      : '';
  const isAnonymous =
    body.is_anonymous === true ||
    rawNickname.length === 0 ||
    rawNickname === ANONYMOUS_NICKNAME_SENTINEL;
  const message = sanitizeText(body.message, 8);
  const skin = isValidSkin(body.skin) ? body.skin : 'fluctus';
  const alreadyPastBirthday = Date.now() >= BIRTHDAY_UTC_MS;
  const isCapsule = !alreadyPastBirthday && Boolean(body.is_capsule);

  if (!isAnonymous) {
    const nickLen = unicodeLength(rawNickname);
    if (nickLen > 20) {
      return jsonResponse({ ok: false, error: 'Nickname must be 1 to 20 characters.' }, 400);
    }
  }
  const msgLen = unicodeLength(message);
  if (msgLen < 1 || msgLen > 200) {
    return jsonResponse({ ok: false, error: 'Message must be 1 to 200 characters.' }, 400);
  }

  // Skip blocked-word check on the internal anonymous sentinel, while still running full message moderation.
  const moderationNickname = isAnonymous ? '' : rawNickname;
  const storedNickname = isAnonymous ? ANONYMOUS_NICKNAME_SENTINEL : rawNickname;

  const settings = await loadModerationSettings(env.DB, env);
  const outcome = resolveWishModerationOutcome(moderationNickname, message, settings);

  if (outcome.action === 'reject') {
    // Explicit rejection: do not insert and never expose which word matched.
    return jsonResponse(
      {
        ok: false,
        code: 'BLOCKED_CONTENT',
        error: 'Submission contains disallowed content.',
      },
      400,
    );
  }

  const url = new URL(request.url);
  const unlocked = isBirthdayUnlocked(url);

  if (outcome.action === 'drop') {
    // Silent drop: do not insert, return a normal-shaped response without leaking drop state.
    let nextId = 1;
    try {
      const nextRow = await env.DB.prepare(
        'SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM wishes',
      ).first<{ next_id: number }>();
      if (nextRow && Number.isFinite(nextRow.next_id) && nextRow.next_id > 0) {
        nextId = nextRow.next_id;
      }
    } catch {
      nextId = 1;
    }

    const syntheticRow: WishRow = {
      id: nextId,
      nickname: storedNickname,
      message,
      skin,
      is_capsule: isCapsule ? 1 : 0,
      likes: 0,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    return jsonResponse(
      {
        ok: true,
        pending: true,
        wish: serializeWishRow(syntheticRow, unlocked),
      },
      201,
    );
  }

  try {
    const inserted = await env.DB.prepare(
      `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status)
       VALUES (?, ?, ?, ?, 0, ?)
       RETURNING id, nickname, message, skin, is_capsule, likes, status, created_at`,
    )
      .bind(storedNickname, message, skin, isCapsule ? 1 : 0, outcome.status)
      .first<WishRow>();

    if (!inserted) {
      return jsonResponse({ ok: false, error: 'Failed to persist wish.' }, 500);
    }

    // Never reveal internal status ('blocked' vs 'pending') or which word matched.
    return jsonResponse(
      {
        ok: true,
        pending: outcome.pending,
        wish: serializeWishRow(inserted, unlocked),
      },
      201,
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to create wish.' }, 500);
  }
};
