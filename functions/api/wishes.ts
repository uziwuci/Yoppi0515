import {
  type Env,
  type WishRow,
  type WishStatus,
  BIRTHDAY_UTC_MS,
  PUBLIC_APPROVED_SQL,
  checkOrigin,
  checkRateLimit,
  containsBlockedWord,
  isBirthdayUnlocked,
  isModerationRequired,
  isValidSkin,
  jsonResponse,
  sanitizeText,
  serializeWishRow,
  unicodeLength,
} from '../../functions-lib/shared';

interface CreateWishBody {
  nickname?: unknown;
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

  if (typeof body.nickname !== 'string' || typeof body.message !== 'string') {
    return jsonResponse({ ok: false, error: 'Nickname and message are required.' }, 400);
  }

  const nickname = sanitizeText(body.nickname, 1).replace(/\n/g, ' ');
  const message = sanitizeText(body.message, 8);
  const skin = isValidSkin(body.skin) ? body.skin : 'fluctus';
  const alreadyPastBirthday = Date.now() >= BIRTHDAY_UTC_MS;
  const isCapsule = !alreadyPastBirthday && Boolean(body.is_capsule);

  const nickLen = unicodeLength(nickname);
  const msgLen = unicodeLength(message);

  if (nickLen < 1 || nickLen > 20) {
    return jsonResponse({ ok: false, error: 'Nickname must be 1 to 20 characters.' }, 400);
  }
  if (msgLen < 1 || msgLen > 200) {
    return jsonResponse({ ok: false, error: 'Message must be 1 to 200 characters.' }, 400);
  }

  const isBlocked = containsBlockedWord(nickname, message, env.BLOCKED_WORDS);
  const requireModeration = isModerationRequired(env);
  const status: WishStatus = isBlocked
    ? 'blocked'
    : requireModeration
      ? 'pending'
      : 'approved';

  try {
    const inserted = await env.DB.prepare(
      `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status)
       VALUES (?, ?, ?, ?, 0, ?)
       RETURNING id, nickname, message, skin, is_capsule, likes, status, created_at`,
    )
      .bind(nickname, message, skin, isCapsule ? 1 : 0, status)
      .first<WishRow>();

    if (!inserted) {
      return jsonResponse({ ok: false, error: 'Failed to persist wish.' }, 500);
    }

    const url = new URL(request.url);
    const unlocked = isBirthdayUnlocked(url);
    // Never reveal internal status ('blocked' vs 'pending') or which word matched.
    return jsonResponse(
      {
        ok: true,
        pending: status !== 'approved',
        wish: serializeWishRow(inserted, unlocked),
      },
      201,
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to create wish.' }, 500);
  }
};
