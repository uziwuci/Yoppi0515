import {
  type Env,
  type WishRow,
  ANONYMOUS_NICKNAME_SENTINEL,
  BIRTHDAY_UTC_MS,
  checkOrigin,
  checkRateLimit,
  countPublicWishes,
  getClientIp,
  insertWishWithOptionalIp,
  isBirthdayUnlocked,
  isValidSkin,
  jsonResponse,
  loadModerationSettings,
  queryPublicWishes,
  resolvePublicWishDisplayNo,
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

    const { rows, total } = await queryPublicWishes(env.DB, {
      skinFilter,
      limit,
      offset,
    });
    const wishes = rows.map((row) => serializeWishRow(row, unlocked));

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

  const allowed = await checkRateLimit(env.DB, request, 'wish_create', 6, 600, env);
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
    // Silent drop: do not insert, return a normal-shaped response without leaking drop state or raw DB ID gaps.
    let prospectiveNo = 1;
    try {
      prospectiveNo = (await countPublicWishes(env.DB)) + 1;
    } catch {
      prospectiveNo = 1;
    }

    const syntheticRow: WishRow = {
      id: prospectiveNo,
      display_no: prospectiveNo,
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
    const rawClientIp = await getClientIp(request, env);
    const storedClientIp = rawClientIp && rawClientIp !== 'unknown' ? rawClientIp : null;

    const inserted = await insertWishWithOptionalIp(env.DB, {
      nickname: storedNickname,
      message,
      skin,
      isCapsule,
      status: outcome.status,
      clientIp: storedClientIp,
    });

    if (!inserted) {
      return jsonResponse({ ok: false, error: 'Failed to persist wish.' }, 500);
    }

    const displayNo = outcome.pending
      ? (await countPublicWishes(env.DB).catch(() => 0)) + 1
      : await resolvePublicWishDisplayNo(env.DB, inserted.id);

    // Never reveal internal status ('blocked' vs 'pending') or which word matched.
    return jsonResponse(
      {
        ok: true,
        pending: outcome.pending,
        wish: serializeWishRow({ ...inserted, display_no: displayNo }, unlocked),
      },
      201,
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to create wish.' }, 500);
  }
};
